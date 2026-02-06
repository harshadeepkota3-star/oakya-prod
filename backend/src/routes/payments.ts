// ═══════════════════════════════════════════════════════════════════════════
// PAYMENT ROUTES
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Response } from "express";
import * as admin from "firebase-admin";
import * as crypto from "crypto";
import fetch from "node-fetch";
import { getFirestore } from "../config/firebase";
import { verifyToken, requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { validateRequired } from "../utils/helpers";

const router = Router();
const db = getFirestore();

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Get Razorpay/Payment credentials from config
// ─────────────────────────────────────────────────────────────────────────────
async function getPaymentConfig(): Promise<{
    apiKey: string;
    apiSecret: string;
}> {
    const configDoc = await db.collection("config").doc("payment").get();
    if (!configDoc.exists || !configDoc.data()?.isActive) {
        throw ApiError.preconditionFailed("Payment gateway is not configured.");
    }
    const config = configDoc.data()!;
    return {
        apiKey: config.razorpayApiKey || config.oakyaApiKey,
        apiSecret: config.razorpayApiSecret || config.oakyaApiSecret,
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /payments/create-order - Create Payment Order (Authenticated user)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/create-order",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const uid = req.user!.uid;
            const data = req.body;

            validateRequired(data, ["orderId"]);

            // Fetch order
            const orderRef = db.collection("orders").doc(data.orderId);
            const orderDoc = await orderRef.get();

            if (!orderDoc.exists) {
                throw ApiError.notFound("Order not found.");
            }

            const order = orderDoc.data()!;

            // Verify ownership
            if (order.userId !== uid) {
                throw ApiError.forbidden("This is not your order.");
            }

            // Verify order is payable
            if (order.paymentStatus !== "pending") {
                throw ApiError.preconditionFailed(
                    `Order payment status is ${order.paymentStatus}. Cannot create payment.`
                );
            }

            if (order.orderStatus === "cancelled") {
                throw ApiError.preconditionFailed("Cannot pay for a cancelled order.");
            }

            // Get payment credentials
            const paymentConfig = await getPaymentConfig();

            // Amount in paisa (Razorpay standard)
            const amountInPaisa = Math.round(order.total * 100);

            // Create Razorpay order via API
            const authHeader = Buffer.from(
                `${paymentConfig.apiKey}:${paymentConfig.apiSecret}`
            ).toString("base64");

            const response = await fetch("https://api.razorpay.com/v1/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Basic ${authHeader}`,
                },
                body: JSON.stringify({
                    amount: amountInPaisa,
                    currency: "INR",
                    receipt: order.id,
                    notes: {
                        orderId: order.id,
                        userId: uid,
                    },
                }),
            });

            if (!response.ok) {
                const errBody = await response.text();
                console.error("Payment order creation failed", {
                    status: response.status,
                    body: errBody,
                });
                throw ApiError.internal("Payment gateway error. Please try again.");
            }

            const paymentOrder = (await response.json()) as any;

            // Store the payment order ID on our order
            await orderRef.update({
                paymentOrderId: paymentOrder.id,
                paymentStatus: "created",
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            console.log(`Payment order created: ${paymentOrder.id} for order ${order.id}`);

            res.json({
                success: true,
                data: {
                    paymentOrderId: paymentOrder.id,
                    amount: amountInPaisa,
                    currency: "INR",
                    keyId: paymentConfig.apiKey, // Frontend needs this to invoke checkout
                },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Payment order creation error:", error);
            throw ApiError.internal("Failed to create payment order.");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /payments/verify - Verify Payment (Authenticated user)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/verify",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const uid = req.user!.uid;
            const data = req.body;

            validateRequired(data, ["orderId", "paymentId", "signature"]);

            const orderRef = db.collection("orders").doc(data.orderId);
            const orderDoc = await orderRef.get();

            if (!orderDoc.exists) {
                throw ApiError.notFound("Order not found.");
            }

            const order = orderDoc.data()!;

            if (order.userId !== uid) {
                throw ApiError.forbidden("This is not your order.");
            }

            if (order.paymentStatus === "paid") {
                // Idempotent: already paid
                res.json({
                    success: true,
                    data: { alreadyPaid: true },
                });
                return;
            }

            if (!order.paymentOrderId) {
                throw ApiError.preconditionFailed(
                    "No payment order found. Create payment first."
                );
            }

            // Get payment secret for signature verification
            const paymentConfig = await getPaymentConfig();

            // ── SIGNATURE VERIFICATION ──
            // Standard HMAC-SHA256: order_id|payment_id signed with secret
            const expectedSignature = crypto
                .createHmac("sha256", paymentConfig.apiSecret)
                .update(`${order.paymentOrderId}|${data.paymentId}`)
                .digest("hex");

            if (expectedSignature !== data.signature) {
                console.error("Payment signature mismatch", {
                    orderId: data.orderId,
                    expected: expectedSignature,
                    received: data.signature,
                });

                // Mark as failed
                await orderRef.update({
                    paymentStatus: "failed",
                    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                });

                throw ApiError.forbidden("Payment verification failed. Signature mismatch.");
            }

            // ── PAYMENT VERIFIED: Update order ──
            await orderRef.update({
                paymentStatus: "paid",
                paymentId: data.paymentId,
                orderStatus: "confirmed",
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            console.log(
                `Payment verified for order ${data.orderId}. Payment ID: ${data.paymentId}`
            );

            res.json({
                success: true,
                data: { orderStatus: "confirmed" },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Payment verification error:", error);
            throw ApiError.internal("Failed to verify payment.");
        }
    }
);

export default router;
