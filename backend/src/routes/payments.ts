// ═══════════════════════════════════════════════════════════════════════════
// PAYMENT ROUTES - Standalone MERN Version
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Response } from "express";
import crypto from "crypto";
import fetch from "node-fetch";
import { verifyToken, requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { validateRequired } from "../utils/helpers";
import Order from "../models/Order";
import Setting from "../models/Setting";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Get Payment credentials
// ─────────────────────────────────────────────────────────────────────────────
async function getPaymentConfig(): Promise<{
    apiKey: string;
    apiSecret: string;
}> {
    const setting = await Setting.findOne({ key: 'payment' });
    const config = setting?.value;

    if (!config || !config.isActive) {
        throw ApiError.preconditionFailed("Payment gateway is not configured.");
    }

    return {
        apiKey: config.razorpayApiKey,
        apiSecret: config.razorpayApiSecret,
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /payments/create-order
// ─────────────────────────────────────────────────────────────────────────────
router.post("/create-order", verifyToken, requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const { orderId } = req.body;
        validateRequired(req.body, ["orderId"]);

        const order = await Order.findById(orderId);
        if (!order) throw ApiError.notFound("Order not found.");
        if (order.userId.toString() !== userId) throw ApiError.forbidden("Access denied.");
        if (order.paymentStatus !== "pending") throw ApiError.preconditionFailed("Order already processed.");

        const paymentConfig = await getPaymentConfig();
        const amountInPaisa = Math.round(order.totalAmount * 100);

        const authHeader = Buffer.from(`${paymentConfig.apiKey}:${paymentConfig.apiSecret}`).toString("base64");

        const response = await fetch("https://api.razorpay.com/v1/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Basic ${authHeader}`,
            },
            body: JSON.stringify({
                amount: amountInPaisa,
                currency: "INR",
                receipt: order._id.toString(),
            }),
        });

        if (!response.ok) throw ApiError.internal("Payment gateway error.");

        const paymentOrder = (await response.json()) as any;

        order.paymentId = paymentOrder.id; // Using paymentId field to store RPS Order ID initially
        await order.save();

        res.json({
            success: true,
            data: {
                paymentOrderId: paymentOrder.id,
                amount: amountInPaisa,
                currency: "INR",
                keyId: paymentConfig.apiKey,
            },
        });
    } catch (error: any) {
        if (error instanceof ApiError) throw error;
        throw ApiError.internal("Failed to create payment order.");
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /payments/verify
// ─────────────────────────────────────────────────────────────────────────────
router.post("/verify", verifyToken, requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const { orderId, paymentId, signature } = req.body;
        validateRequired(req.body, ["orderId", "paymentId", "signature"]);

        const order = await Order.findById(orderId);
        if (!order || order.userId.toString() !== userId) throw ApiError.notFound("Order not found.");

        const paymentConfig = await getPaymentConfig();
        const expectedSignature = crypto
            .createHmac("sha256", paymentConfig.apiSecret)
            .update(`${order.paymentId}|${paymentId}`)
            .digest("hex");

        if (expectedSignature !== signature) {
            order.paymentStatus = "failed";
            await order.save();
            throw ApiError.forbidden("Payment verification failed.");
        }

        order.paymentStatus = "paid";
        order.paymentId = paymentId; // Store actual Razorpay Payment ID
        order.orderStatus = "placed";
        await order.save();

        res.json({ success: true, data: { status: "paid" } });
    } catch (error: any) {
        if (error instanceof ApiError) throw error;
        throw ApiError.internal("Payment verification failed.");
    }
});

export default router;
