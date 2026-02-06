// ═══════════════════════════════════════════════════════════════════════════
// ORDER ROUTES
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Response } from "express";
import * as admin from "firebase-admin";
import { getFirestore } from "../config/firebase";
import { verifyToken, requireAuth, requireAdmin, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import {
    validateRequired,
    calculateTax,
    calculateShipping,
    calculateDiscount,
    roundToTwo,
} from "../utils/helpers";
import { CreateOrderRequest, OrderItem, AddressSnapshot } from "../types";

const router = Router();
const db = getFirestore();

// ─────────────────────────────────────────────────────────────────────────────
// POST /orders - Create Order (Authenticated user)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const uid = req.user!.uid;
            const data: CreateOrderRequest = req.body;

            validateRequired(data as any, ["items", "addressId"]);

            if (!Array.isArray(data.items) || data.items.length === 0) {
                throw ApiError.badRequest("Order must contain at least one item.");
            }

            if (data.items.length > 20) {
                throw ApiError.badRequest("Maximum 20 items per order.");
            }

            // ── STEP 1: Fetch address ──
            const addressDoc = await db.collection("addresses").doc(data.addressId).get();

            if (!addressDoc.exists || addressDoc.data()?.userId !== uid) {
                throw ApiError.notFound("Address not found or doesn't belong to you.");
            }

            const addr = addressDoc.data()!;
            const addressSnapshot: AddressSnapshot = {
                name: addr.name,
                phone: addr.phone,
                addressLine1: addr.addressLine1,
                addressLine2: addr.addressLine2 || "",
                city: addr.city,
                state: addr.state,
                pincode: addr.pincode,
            };

            // ── STEP 2: Fetch configs ──
            const [taxConfigDoc, shippingConfigDoc] = await Promise.all([
                db.collection("config").doc("tax").get(),
                db.collection("config").doc("shipping").get(),
            ]);

            const taxConfig = taxConfigDoc.exists
                ? taxConfigDoc.data()!
                : { type: "percentage", value: 0, isActive: false };

            const shippingConfig = shippingConfigDoc.exists
                ? shippingConfigDoc.data()!
                : { baseCharge: 0, isActive: false };

            // ── STEP 3: Validate coupon if provided ──
            let couponData: any = null;
            if (data.couponCode) {
                const couponSnapshot = await db
                    .collection("coupons")
                    .where("code", "==", data.couponCode.toUpperCase().trim())
                    .where("isActive", "==", true)
                    .limit(1)
                    .get();

                if (couponSnapshot.empty) {
                    throw ApiError.notFound("Invalid or expired coupon code.");
                }

                const coupon = couponSnapshot.docs[0].data();
                const now = admin.firestore.Timestamp.now();

                if (coupon.expiryDate && coupon.expiryDate.toMillis() < now.toMillis()) {
                    throw ApiError.preconditionFailed("Coupon has expired.");
                }

                couponData = coupon;
            }

            // ── STEP 4: ATOMIC stock validation + reduction via transaction ──
            const orderRef = db.collection("orders").doc();

            const orderData = await db.runTransaction(async (txn) => {
                const orderItems: OrderItem[] = [];
                let subtotal = 0;

                // Validate each item
                for (const item of data.items) {
                    if (!item.productId || !item.variantId || !item.quantity) {
                        throw ApiError.badRequest(
                            "Each item must have productId, variantId, and quantity."
                        );
                    }

                    if (item.quantity < 1 || item.quantity > 10) {
                        throw ApiError.badRequest(`Quantity must be 1-10. Got: ${item.quantity}`);
                    }

                    const qty = Math.floor(item.quantity);

                    // Fetch product (server-side price truth)
                    const productRef = db.collection("products").doc(item.productId);
                    const productDoc = await txn.get(productRef);

                    if (!productDoc.exists || !productDoc.data()?.isActive) {
                        throw ApiError.notFound(`Product ${item.productId} is unavailable.`);
                    }

                    const product = productDoc.data()!;

                    // Fetch variant
                    const variantRef = productRef.collection("variants").doc(item.variantId);
                    const variantDoc = await txn.get(variantRef);

                    if (!variantDoc.exists) {
                        throw ApiError.notFound(
                            `Variant ${item.variantId} not found for product ${product.name}.`
                        );
                    }

                    const variant = variantDoc.data()!;

                    // CRITICAL: Stock check
                    if (variant.stock < qty) {
                        throw ApiError.resourceExhausted(
                            `Insufficient stock for ${product.name} (${variant.size}/${variant.color}). Available: ${variant.stock}, requested: ${qty}`
                        );
                    }

                    // Decrement stock atomically
                    txn.update(variantRef, {
                        stock: admin.firestore.FieldValue.increment(-qty),
                    });

                    const unitPrice = product.discountedPrice || product.originalPrice;
                    const lineTotal = roundToTwo(unitPrice * qty);
                    subtotal += lineTotal;

                    orderItems.push({
                        productId: item.productId,
                        variantId: item.variantId,
                        name: product.name,
                        image: product.images?.[0] || "",
                        size: variant.size,
                        color: variant.color,
                        quantity: qty,
                        price: unitPrice,
                    });
                }

                subtotal = roundToTwo(subtotal);

                // Calculate financials server-side
                const discount = calculateDiscount(subtotal, couponData);
                const taxableAmount = roundToTwo(subtotal - discount);
                const tax = calculateTax(taxableAmount, taxConfig as any);
                const shipping = calculateShipping(subtotal, shippingConfig as any);
                const total = roundToTwo(taxableAmount + tax + shipping);

                const now = admin.firestore.FieldValue.serverTimestamp();

                const order = {
                    id: orderRef.id,
                    userId: uid,
                    items: orderItems,
                    addressSnapshot,
                    subtotal,
                    discount,
                    tax,
                    shipping,
                    total,
                    couponCode: data.couponCode?.toUpperCase().trim() || null,
                    paymentStatus: "pending" as const,
                    paymentId: null,
                    paymentOrderId: null,
                    orderStatus: "pending" as const,
                    shiprocketOrderId: null,
                    shiprocketShipmentId: null,
                    awbCode: null,
                    createdAt: now,
                    updatedAt: now,
                };

                txn.set(orderRef, order);

                return order;
            });

            console.log(`Order created: ${orderRef.id} by user ${uid}`);

            res.status(201).json({
                success: true,
                data: {
                    orderId: orderRef.id,
                    total: orderData.total,
                    subtotal: orderData.subtotal,
                    discount: orderData.discount,
                    tax: orderData.tax,
                    shipping: orderData.shipping,
                },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Order creation failed:", error);
            throw ApiError.internal("Failed to create order");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// PUT /orders/:orderId/status - Update Order Status (Admin only)
// ─────────────────────────────────────────────────────────────────────────────
router.put(
    "/:orderId/status",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { orderId } = req.params;
            const { orderStatus } = req.body;

            const validStatuses = ["confirmed", "processing", "shipped", "delivered", "cancelled"];

            if (!validStatuses.includes(orderStatus)) {
                throw ApiError.badRequest(
                    `Invalid status. Must be one of: ${validStatuses.join(", ")}`
                );
            }

            const orderRef = db.collection("orders").doc(orderId);
            const orderDoc = await orderRef.get();

            if (!orderDoc.exists) {
                throw ApiError.notFound("Order not found.");
            }

            const order = orderDoc.data()!;

            // Immutability enforcement: can't modify delivered/cancelled orders
            if (["delivered", "cancelled"].includes(order.orderStatus)) {
                throw ApiError.preconditionFailed(
                    `Cannot modify order in ${order.orderStatus} state.`
                );
            }

            // If cancelling: restore stock
            if (orderStatus === "cancelled" && order.paymentStatus !== "paid") {
                await restoreOrderStock(order);
            }

            await orderRef.update({
                orderStatus,
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            console.log(`Order ${orderId} status -> ${orderStatus}`);

            res.json({
                success: true,
                data: { message: "Order status updated" },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Update order status error:", error);
            throw ApiError.internal("Failed to update order status");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /orders/:orderId/cancel - Cancel Order (User - only if pending/confirmed)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/:orderId/cancel",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const uid = req.user!.uid;
            const { orderId } = req.params;

            const orderRef = db.collection("orders").doc(orderId);
            const orderDoc = await orderRef.get();

            if (!orderDoc.exists) {
                throw ApiError.notFound("Order not found.");
            }

            const order = orderDoc.data()!;

            if (order.userId !== uid) {
                throw ApiError.forbidden("This is not your order.");
            }

            if (!["pending", "confirmed"].includes(order.orderStatus)) {
                throw ApiError.preconditionFailed(
                    `Cannot cancel order in ${order.orderStatus} state.`
                );
            }

            // Restore stock
            await restoreOrderStock(order);

            await orderRef.update({
                orderStatus: "cancelled",
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            console.log(`Order ${orderId} cancelled by user ${uid}`);

            res.json({
                success: true,
                data: { message: "Order cancelled successfully" },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Cancel order error:", error);
            throw ApiError.internal("Failed to cancel order");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /orders/:orderId - Get order by ID
// ─────────────────────────────────────────────────────────────────────────────
router.get(
    "/:orderId",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const uid = req.user!.uid;
            const { orderId } = req.params;

            const orderDoc = await db.collection("orders").doc(orderId).get();

            if (!orderDoc.exists) {
                throw ApiError.notFound("Order not found.");
            }

            const order = orderDoc.data()!;

            // Check ownership (unless admin)
            if (order.userId !== uid && req.user!.role !== "admin") {
                throw ApiError.forbidden("This is not your order.");
            }

            res.json({
                success: true,
                data: order,
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to get order");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /orders - Get user's orders
// ─────────────────────────────────────────────────────────────────────────────
router.get(
    "/",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const uid = req.user!.uid;
            const { limit: limitStr } = req.query;

            let query: FirebaseFirestore.Query = db
                .collection("orders")
                .where("userId", "==", uid)
                .orderBy("createdAt", "desc");

            const limit = Math.min(parseInt(limitStr as string) || 20, 50);
            query = query.limit(limit);

            const snapshot = await query.get();
            const orders = snapshot.docs.map((doc) => doc.data());

            res.json({
                success: true,
                data: orders,
            });
        } catch (error: any) {
            console.error("Get orders error:", error);
            throw ApiError.internal("Failed to get orders");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// STOCK RESTORATION HELPER
// ─────────────────────────────────────────────────────────────────────────────
async function restoreOrderStock(order: any): Promise<void> {
    const batch = db.batch();

    for (const item of order.items) {
        const variantRef = db
            .collection("products")
            .doc(item.productId)
            .collection("variants")
            .doc(item.variantId);

        batch.update(variantRef, {
            stock: admin.firestore.FieldValue.increment(item.quantity),
        });
    }

    await batch.commit();
    console.log(`Stock restored for order ${order.id}`);
}

export default router;
