// ═══════════════════════════════════════════════════════════════════════════
// ORDER ROUTES - Standalone MERN Version
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Response } from "express";
import { verifyToken, requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import {
    validateRequired,
    calculateTax,
    calculateShipping,
    calculateDiscount,
    roundToTwo,
} from "../utils/helpers";
import Order from "../models/Order";
import Product from "../models/Product";
import User from "../models/User";
import Coupon from "../models/Coupon";
import Setting from "../models/Setting";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// POST /orders - Create Order
// ─────────────────────────────────────────────────────────────────────────────
router.post("/", verifyToken, requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const data = req.body;

        validateRequired(data, ["items", "addressId"]);

        // 1. Fetch User & Address
        const user = await User.findById(userId);
        if (!user) throw ApiError.notFound("User not found.");

        const address = user.addresses.find((a: any) => a._id.toString() === data.addressId);
        if (!address) throw ApiError.notFound("Address not found.");

        // 2. Fetch Configs
        const [taxSetting, shippingSetting] = await Promise.all([
            Setting.findOne({ key: 'tax' }),
            Setting.findOne({ key: 'shipping' }),
        ]);

        const taxConfig = taxSetting?.value || { type: "percentage", value: 0, isActive: false };
        const shippingConfig = shippingSetting?.value || { baseCharge: 0, isActive: false };

        // 3. Validate Coupon
        let couponData: any = null;
        if (data.couponCode) {
            couponData = await Coupon.findOne({
                code: data.couponCode.toUpperCase().trim(),
                isActive: true
            });
            if (!couponData) throw ApiError.notFound("Invalid or expired coupon.");
            if (couponData.expiryDate && new Date(couponData.expiryDate) < new Date()) {
                throw ApiError.preconditionFailed("Coupon has expired.");
            }
        }

        // 4. Validate Items & Build Order
        let subtotal = 0;
        const orderItems: any[] = [];

        for (const item of data.items) {
            const product: any = await Product.findById(item.productId);
            if (!product || !product.isActive) {
                throw ApiError.notFound(`Product ${item.productId} is unavailable.`);
            }

            const variant = product.variants.find((v: any) => v._id.toString() === item.variantId);
            if (!variant) throw ApiError.notFound("Variant not found.");

            if (variant.stock < item.quantity) {
                throw ApiError.resourceExhausted(`Insufficient stock for ${product.name}.`);
            }

            // Update stock
            variant.stock -= item.quantity;
            await product.save();

            const price = product.discountedPrice || product.originalPrice;
            subtotal += price * item.quantity;

            orderItems.push({
                productId: product._id,
                variantId: variant._id,
                name: product.name,
                size: variant.size,
                color: variant.color,
                quantity: item.quantity,
                price: price
            });
        }

        const discount = calculateDiscount(subtotal, couponData);
        const taxableAmount = subtotal - discount;
        const tax = calculateTax(taxableAmount, taxConfig);
        const shipping = calculateShipping(subtotal, shippingConfig);
        const total = roundToTwo(taxableAmount + tax + shipping);

        const order = new Order({
            userId,
            items: orderItems,
            totalAmount: total,
            shippingAddress: {
                street: address.street,
                city: address.city,
                state: address.state,
                zip: address.zip
            },
            paymentStatus: "pending",
            orderStatus: "placed"
        });

        await order.save();

        res.status(201).json({
            success: true,
            data: {
                orderId: order._id,
                total: total
            }
        });

    } catch (error: any) {
        if (error instanceof ApiError) throw error;
        throw ApiError.internal("Failed to create order");
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /orders/my-orders - Get current user's orders
// ─────────────────────────────────────────────────────────────────────────────
router.get("/my-orders", verifyToken, requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const orders = await Order.find({ userId: req.user!.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: orders });
    } catch (error: any) {
        throw ApiError.internal("Failed to fetch orders");
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /orders/:orderId - Get single order
// ─────────────────────────────────────────────────────────────────────────────
router.get("/:orderId", verifyToken, requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const order = await Order.findById(req.params.orderId);
        if (!order) throw ApiError.notFound("Order not found.");

        if (order.userId.toString() !== req.user!.id && req.user!.role !== 'admin') {
            throw ApiError.forbidden("Access denied.");
        }

        res.json({ success: true, data: order });
    } catch (error: any) {
        if (error instanceof ApiError) throw error;
        throw ApiError.internal("Failed to fetch order");
    }
});

export default router;
