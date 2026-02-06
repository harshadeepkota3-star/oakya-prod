// ═══════════════════════════════════════════════════════════════════════════
// WEBHOOK ROUTES - Standalone MERN Version
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Request, Response } from "express";
import crypto from "crypto";
import Order from "../models/Order";
import Setting from "../models/Setting";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// POST /webhooks/payment - Razorpay Webhook
// ─────────────────────────────────────────────────────────────────────────────
router.post("/payment", async (req: Request, res: Response): Promise<void> => {
    try {
        const signature = req.headers["x-razorpay-signature"] as string;
        const body = JSON.stringify(req.body);

        const setting = await Setting.findOne({ key: 'payment' });
        const secret = setting?.value?.razorpayWebhookSecret || setting?.value?.razorpayApiSecret;

        if (!secret) {
            res.status(500).send("Webhook secret not configured.");
            return;
        }

        const expectedSig = crypto.createHmac("sha256", secret).update(body).digest("hex");

        if (expectedSig !== signature) {
            res.status(401).send("Invalid signature.");
            return;
        }

        const { event, payload } = req.body;
        const payment = payload?.payment?.entity;
        const orderId = payment?.notes?.orderId;

        if (orderId) {
            const order = await Order.findById(orderId);
            if (order) {
                if (event === "payment.captured") {
                    order.paymentStatus = "paid";
                    order.paymentId = payment.id;
                    order.orderStatus = "placed";
                } else if (event === "payment.failed") {
                    order.paymentStatus = "failed";
                }
                await order.save();
            }
        }

        res.status(200).json({ received: true });
        return;
    } catch (error: any) {
        console.error("Webhook error:", error.message);
        res.status(500).send("Internal error");
        return;
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /webhooks/shiprocket - Shiprocket Webhook
// ─────────────────────────────────────────────────────────────────────────────
router.post("/shiprocket", async (req: Request, res: Response): Promise<void> => {
    try {
        const { order_id, current_status } = req.body;
        if (!order_id) {
            res.status(400).send("Missing order_id");
            return;
        }

        const order = await Order.findOne({ shiprocketOrderId: order_id.toString() });
        if (!order) {
            res.status(200).json({ received: true });
            return;
        }

        const status = (current_status || "").toLowerCase();
        if (status.includes("delivered")) {
            order.orderStatus = "delivered";
        } else if (status.includes("shipped") || status.includes("picked up")) {
            order.orderStatus = "shipped";
        }

        await order.save();
        res.status(200).json({ received: true });
        return;
    } catch (error: any) {
        console.error("Shiprocket webhook error:", error.message);
        res.status(500).send("Internal error");
        return;
    }
});

export default router;
