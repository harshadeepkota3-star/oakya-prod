// ═══════════════════════════════════════════════════════════════════════════
// SHIPPING ROUTES - Standalone MERN Version
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Response } from "express";
import fetch from "node-fetch";
import { verifyToken, requireAdmin, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { validateRequired } from "../utils/helpers";
import Order from "../models/Order";
import Setting from "../models/Setting";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
async function getShiprocketToken(): Promise<string> {
    const setting = await Setting.findOne({ key: 'shiprocket' });
    const config = setting?.value;

    if (!config || !config.isActive) {
        throw ApiError.preconditionFailed("Shiprocket is not configured.");
    }

    const response = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: config.email, password: config.password }),
    });

    if (!response.ok) throw ApiError.internal("Shiprocket auth failed.");
    const data = (await response.json()) as any;
    return data.token;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /shipping/create-shipment
// ─────────────────────────────────────────────────────────────────────────────
router.post("/create-shipment", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { orderId } = req.body;
        validateRequired(req.body, ["orderId"]);

        const order = await Order.findById(orderId).populate('userId', 'name email phone');
        if (!order) throw ApiError.notFound("Order not found.");
        if (order.paymentStatus !== "paid") throw ApiError.preconditionFailed("Order not paid.");
        if (!order.shippingAddress) throw ApiError.badRequest("Shipping address missing.");

        const token = await getShiprocketToken();
        const shiprocketSetting = await Setting.findOne({ key: 'shiprocket' });
        const srConfig = shiprocketSetting?.value;

        const payload = {
            order_id: order._id.toString(),
            order_date: new Date().toISOString().split('T')[0],
            pickup_location: srConfig.pickupLocation || "Primary",
            billing_customer_name: (order.userId as any).name,
            billing_last_name: "",
            billing_address: order.shippingAddress?.street || "",
            billing_city: order.shippingAddress?.city || "",
            billing_pincode: order.shippingAddress?.zip || "",
            billing_state: order.shippingAddress?.state || "",
            billing_country: "India",
            billing_email: (order.userId as any).email,
            billing_phone: (order.userId as any).phone || "0000000000",
            shipping_is_billing: true,
            order_items: order.items.map((item: any) => ({
                name: item.name,
                sku: item.variantId,
                units: item.quantity,
                selling_price: item.price
            })),
            payment_method: "Prepaid",
            sub_total: order.totalAmount,
            length: 10, breadth: 10, height: 10, weight: 0.5
        };

        const response = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const result = (await response.json()) as any;
        if (!response.ok) throw ApiError.internal(result.message || "Shiprocket error");

        order.shiprocketOrderId = result.order_id;
        order.shiprocketShipmentId = result.shipment_id;
        order.orderStatus = "shipped";
        await order.save();

        res.json({ success: true, data: result });
    } catch (error: any) {
        if (error instanceof ApiError) throw error;
        throw ApiError.internal("Failed to create shipment.");
    }
});

export default router;
