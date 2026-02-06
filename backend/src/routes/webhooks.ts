// ═══════════════════════════════════════════════════════════════════════════
// WEBHOOK ROUTES
// For external service callbacks (Razorpay, Shiprocket)
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Request, Response } from "express";
import * as admin from "firebase-admin";
import * as crypto from "crypto";
import { getFirestore } from "../config/firebase";

const router = Router();
const db = getFirestore();

// ─────────────────────────────────────────────────────────────────────────────
// POST /webhooks/payment - Payment Webhook (Razorpay)
// ─────────────────────────────────────────────────────────────────────────────
router.post("/payment", async (req: Request, res: Response) => {
    try {
        const webhookSignature = req.headers["x-razorpay-signature"] as string;
        const webhookBody = JSON.stringify(req.body);

        // Fetch secret
        const configDoc = await db.collection("config").doc("payment").get();
        if (!configDoc.exists) {
            console.error("Payment config not found for webhook");
            res.status(500).send("Payment config not found");
            return;
        }

        const webhookSecret =
            configDoc.data()?.razorpayWebhookSecret ||
            configDoc.data()?.razorpayApiSecret;

        // Verify webhook signature
        const expectedSig = crypto
            .createHmac("sha256", webhookSecret)
            .update(webhookBody)
            .digest("hex");

        if (expectedSig !== webhookSignature) {
            console.error("Webhook signature mismatch");
            res.status(401).send("Invalid signature");
            return;
        }

        const event = req.body;
        const eventType = event.event;

        console.log(`Webhook received: ${eventType}`, {
            paymentId: event.payload?.payment?.entity?.id,
        });

        switch (eventType) {
            case "payment.captured": {
                const payment = event.payload.payment.entity;
                const orderId = payment.notes?.orderId;

                if (orderId) {
                    await db.collection("orders").doc(orderId).update({
                        paymentStatus: "paid",
                        paymentId: payment.id,
                        orderStatus: "confirmed",
                        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                    });
                    console.log(`Webhook: Order ${orderId} marked paid`);
                }
                break;
            }

            case "payment.failed": {
                const payment = event.payload.payment.entity;
                const orderId = payment.notes?.orderId;

                if (orderId) {
                    const orderDoc = await db.collection("orders").doc(orderId).get();
                    if (orderDoc.exists && orderDoc.data()?.paymentStatus !== "paid") {
                        await db.collection("orders").doc(orderId).update({
                            paymentStatus: "failed",
                            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                        });
                        console.log(`Webhook: Order ${orderId} payment failed`);
                    }
                }
                break;
            }

            case "refund.processed": {
                const refund = event.payload.refund.entity;
                const orderId = refund.notes?.orderId;

                if (orderId) {
                    await db.collection("orders").doc(orderId).update({
                        paymentStatus: "refunded",
                        orderStatus: "cancelled",
                        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                    });
                    console.log(`Webhook: Order ${orderId} refunded`);
                }
                break;
            }

            default:
                console.log(`Unhandled webhook event: ${eventType}`);
        }

        res.status(200).json({ received: true });
    } catch (error: any) {
        console.error("Webhook processing error:", error.message);
        res.status(500).send("Internal error");
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /webhooks/shiprocket - Shiprocket Webhook
// ─────────────────────────────────────────────────────────────────────────────
router.post("/shiprocket", async (req: Request, res: Response) => {
    try {
        const payload = req.body;
        const orderId = payload.order_id;
        const currentStatus = payload.current_status;

        console.log("Shiprocket webhook received", {
            orderId,
            status: currentStatus,
        });

        if (!orderId) {
            res.status(400).send("Missing order_id");
            return;
        }

        // Find order by shiprocketOrderId
        const orderSnapshot = await db
            .collection("orders")
            .where("shiprocketOrderId", "==", orderId.toString())
            .limit(1)
            .get();

        if (orderSnapshot.empty) {
            console.warn(`No order found for Shiprocket order: ${orderId}`);
            res.status(200).json({ received: true });
            return;
        }

        const orderDoc = orderSnapshot.docs[0];

        // Map Shiprocket status to our order status
        let newStatus: string | null = null;
        const statusLower = (currentStatus || "").toLowerCase();

        if (statusLower.includes("delivered")) {
            newStatus = "delivered";
        } else if (
            statusLower.includes("shipped") ||
            statusLower.includes("in transit") ||
            statusLower.includes("picked up")
        ) {
            newStatus = "shipped";
        } else if (statusLower.includes("rto") || statusLower.includes("return")) {
            newStatus = "returned";
        }

        if (newStatus) {
            await orderDoc.ref.update({
                orderStatus: newStatus,
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
            console.log(
                `Order ${orderDoc.id} status updated to ${newStatus} via Shiprocket webhook`
            );
        }

        res.status(200).json({ received: true });
    } catch (error: any) {
        console.error("Shiprocket webhook error:", error.message);
        res.status(500).send("Internal error");
    }
});

export default router;
