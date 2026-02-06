// ═══════════════════════════════════════════════════════════════════════════
// ADMIN ROUTES
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Response } from "express";
import * as admin from "firebase-admin";
import slugify from "slugify";
import { getFirestore } from "../config/firebase";
import { verifyToken, requireAdmin, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { validateRequired, validatePositiveNumber } from "../utils/helpers";

const router = Router();
const db = getFirestore();

// ═══════════════════════════════════════════════════════════════════════════
// CATEGORY MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

// POST /admin/categories - Create Category
router.post(
    "/categories",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const data = req.body;
            validateRequired(data, ["name"]);

            const ref = db.collection("categories").doc();
            await ref.set({
                id: ref.id,
                name: data.name.trim(),
                slug: slugify(data.name, { lower: true, strict: true }),
                image: data.image || "",
                isActive: data.isActive !== false,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            res.status(201).json({
                success: true,
                data: { categoryId: ref.id },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to create category");
        }
    }
);

// PUT /admin/categories/:categoryId - Update Category
router.put(
    "/categories/:categoryId",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { categoryId } = req.params;
            const data = req.body;

            const ref = db.collection("categories").doc(categoryId);
            const doc = await ref.get();
            if (!doc.exists) {
                throw ApiError.notFound("Category not found.");
            }

            const updateData: Record<string, any> = {};
            if (data.name !== undefined) {
                updateData.name = data.name.trim();
                updateData.slug = slugify(data.name, { lower: true, strict: true });
            }
            if (data.image !== undefined) updateData.image = data.image;
            if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);

            await ref.update(updateData);

            res.json({
                success: true,
                data: { message: "Category updated" },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to update category");
        }
    }
);

// DELETE /admin/categories/:categoryId - Delete Category
router.delete(
    "/categories/:categoryId",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { categoryId } = req.params;

            // Check if products exist in this category
            const products = await db
                .collection("products")
                .where("categoryId", "==", categoryId)
                .limit(1)
                .get();

            if (!products.empty) {
                throw ApiError.preconditionFailed(
                    "Cannot delete category with existing products. Reassign products first."
                );
            }

            await db.collection("categories").doc(categoryId).delete();

            res.json({
                success: true,
                data: { message: "Category deleted" },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to delete category");
        }
    }
);

// GET /admin/categories - List all categories
router.get(
    "/categories",
    verifyToken,
    requireAdmin,
    async (_req: AuthenticatedRequest, res: Response) => {
        try {
            const snapshot = await db.collection("categories").get();
            const categories = snapshot.docs.map((doc) => doc.data());

            res.json({
                success: true,
                data: categories,
            });
        } catch (error: any) {
            throw ApiError.internal("Failed to list categories");
        }
    }
);

// ═══════════════════════════════════════════════════════════════════════════
// BANNER MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

// POST /admin/banners - Create Banner
router.post(
    "/banners",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const data = req.body;
            validateRequired(data, ["imageUrl", "placement"]);

            const validPlacements = [
                "hero",
                "shop-hero",
                "scrolling",
                "middle-offer",
                "footer-above",
            ];
            if (!validPlacements.includes(data.placement)) {
                throw ApiError.badRequest(
                    `Invalid placement. Must be one of: ${validPlacements.join(", ")}`
                );
            }

            const ref = db.collection("banners").doc();
            await ref.set({
                id: ref.id,
                imageUrl: data.imageUrl,
                link: data.link || "",
                placement: data.placement,
                text: data.text || "",
                isActive: data.isActive !== false,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            res.status(201).json({
                success: true,
                data: { bannerId: ref.id },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to create banner");
        }
    }
);

// PUT /admin/banners/:bannerId - Update Banner
router.put(
    "/banners/:bannerId",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { bannerId } = req.params;
            const data = req.body;

            const ref = db.collection("banners").doc(bannerId);
            const doc = await ref.get();
            if (!doc.exists) {
                throw ApiError.notFound("Banner not found.");
            }

            const updateData: Record<string, any> = {};
            if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
            if (data.link !== undefined) updateData.link = data.link;
            if (data.placement !== undefined) updateData.placement = data.placement;
            if (data.text !== undefined) updateData.text = data.text;
            if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);

            await ref.update(updateData);

            res.json({
                success: true,
                data: { message: "Banner updated" },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to update banner");
        }
    }
);

// DELETE /admin/banners/:bannerId - Delete Banner
router.delete(
    "/banners/:bannerId",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { bannerId } = req.params;
            await db.collection("banners").doc(bannerId).delete();

            res.json({
                success: true,
                data: { message: "Banner deleted" },
            });
        } catch (error: any) {
            throw ApiError.internal("Failed to delete banner");
        }
    }
);

// ═══════════════════════════════════════════════════════════════════════════
// COUPON MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

// POST /admin/coupons - Create Coupon
router.post(
    "/coupons",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const data = req.body;
            validateRequired(data, ["code", "type", "value"]);

            const code = data.code.toUpperCase().trim();

            // Check for duplicate code
            const existing = await db
                .collection("coupons")
                .where("code", "==", code)
                .limit(1)
                .get();

            if (!existing.empty) {
                throw ApiError.conflict(`Coupon code "${code}" already exists.`);
            }

            if (!["percentage", "flat"].includes(data.type)) {
                throw ApiError.badRequest("Coupon type must be 'percentage' or 'flat'.");
            }

            const value = validatePositiveNumber(data.value, "value");
            if (data.type === "percentage" && value > 100) {
                throw ApiError.badRequest("Percentage discount cannot exceed 100.");
            }

            const ref = db.collection("coupons").doc();
            await ref.set({
                id: ref.id,
                code,
                type: data.type,
                value,
                minOrderValue: data.minOrderValue || 0,
                isActive: data.isActive !== false,
                expiryDate: data.expiryDate
                    ? admin.firestore.Timestamp.fromDate(new Date(data.expiryDate))
                    : null,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            res.status(201).json({
                success: true,
                data: { couponId: ref.id },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to create coupon");
        }
    }
);

// PUT /admin/coupons/:couponId - Update Coupon
router.put(
    "/coupons/:couponId",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { couponId } = req.params;
            const data = req.body;

            const ref = db.collection("coupons").doc(couponId);
            const doc = await ref.get();
            if (!doc.exists) {
                throw ApiError.notFound("Coupon not found.");
            }

            const updateData: Record<string, any> = {};
            if (data.value !== undefined) {
                updateData.value = validatePositiveNumber(data.value, "value");
            }
            if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);
            if (data.minOrderValue !== undefined) {
                updateData.minOrderValue = validatePositiveNumber(
                    data.minOrderValue,
                    "minOrderValue"
                );
            }
            if (data.expiryDate !== undefined) {
                updateData.expiryDate = admin.firestore.Timestamp.fromDate(
                    new Date(data.expiryDate)
                );
            }

            await ref.update(updateData);

            res.json({
                success: true,
                data: { message: "Coupon updated" },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to update coupon");
        }
    }
);

// DELETE /admin/coupons/:couponId - Delete Coupon
router.delete(
    "/coupons/:couponId",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { couponId } = req.params;
            await db.collection("coupons").doc(couponId).delete();

            res.json({
                success: true,
                data: { message: "Coupon deleted" },
            });
        } catch (error: any) {
            throw ApiError.internal("Failed to delete coupon");
        }
    }
);

// ═══════════════════════════════════════════════════════════════════════════
// CONFIG MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

// PUT /admin/config/:configType - Update Config
router.put(
    "/config/:configType",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { configType } = req.params;
            const data = req.body;

            const validTypes = ["shipping", "tax", "payment", "shiprocket", "branding"];
            if (!validTypes.includes(configType)) {
                throw ApiError.badRequest(
                    `Invalid config type. Must be one of: ${validTypes.join(", ")}`
                );
            }

            const configRef = db.collection("config").doc(configType);

            // Type-specific validation
            switch (configType) {
                case "shipping": {
                    const update: Record<string, any> = {};
                    if (data.baseCharge !== undefined) {
                        update.baseCharge = validatePositiveNumber(data.baseCharge, "baseCharge");
                    }
                    if (data.perKgCharge !== undefined) {
                        update.perKgCharge = validatePositiveNumber(data.perKgCharge, "perKgCharge");
                    }
                    if (data.freeShippingAbove !== undefined) {
                        update.freeShippingAbove = validatePositiveNumber(
                            data.freeShippingAbove,
                            "freeShippingAbove"
                        );
                    }
                    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
                    await configRef.set(update, { merge: true });
                    break;
                }

                case "tax": {
                    const update: Record<string, any> = {};
                    if (data.name !== undefined) update.name = data.name;
                    if (data.type !== undefined) {
                        if (!["percentage", "flat"].includes(data.type)) {
                            throw ApiError.badRequest("Tax type must be 'percentage' or 'flat'.");
                        }
                        update.type = data.type;
                    }
                    if (data.value !== undefined) {
                        update.value = validatePositiveNumber(data.value, "value");
                    }
                    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
                    await configRef.set(update, { merge: true });
                    break;
                }

                case "payment": {
                    const update: Record<string, any> = {};
                    if (data.razorpayApiKey !== undefined) update.razorpayApiKey = data.razorpayApiKey;
                    if (data.razorpayApiSecret !== undefined) update.razorpayApiSecret = data.razorpayApiSecret;
                    if (data.razorpayWebhookSecret !== undefined) update.razorpayWebhookSecret = data.razorpayWebhookSecret;
                    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
                    await configRef.set(update, { merge: true });
                    break;
                }

                case "shiprocket": {
                    const update: Record<string, any> = {};
                    if (data.email !== undefined) update.email = data.email;
                    if (data.password !== undefined) update.password = data.password;
                    if (data.pickupPincode !== undefined) update.pickupPincode = data.pickupPincode;
                    if (data.pickupLocation !== undefined) update.pickupLocation = data.pickupLocation;
                    if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
                    await configRef.set(update, { merge: true });
                    break;
                }

                case "branding": {
                    const update: Record<string, any> = {};
                    if (data.storeName !== undefined) update.storeName = data.storeName;
                    if (data.supportEmail !== undefined) update.supportEmail = data.supportEmail;
                    if (data.logoUrl !== undefined) update.logoUrl = data.logoUrl;
                    await configRef.set(update, { merge: true });
                    break;
                }
            }

            console.log(`Config updated: ${configType}`);

            res.json({
                success: true,
                data: { message: `${configType} config updated` },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to update config");
        }
    }
);

// GET /admin/config/:configType - Get Config
router.get(
    "/config/:configType",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { configType } = req.params;
            const configDoc = await db.collection("config").doc(configType).get();

            if (!configDoc.exists) {
                res.json({
                    success: true,
                    data: {},
                });
                return;
            }

            res.json({
                success: true,
                data: configDoc.data(),
            });
        } catch (error: any) {
            throw ApiError.internal("Failed to get config");
        }
    }
);

// ═══════════════════════════════════════════════════════════════════════════
// DASHBOARD STATS
// ═══════════════════════════════════════════════════════════════════════════

// GET /admin/dashboard/stats - Get Dashboard Stats
router.get(
    "/dashboard/stats",
    verifyToken,
    requireAdmin,
    async (_req: AuthenticatedRequest, res: Response) => {
        try {
            const [ordersSnap, productsSnap, couponsSnap] = await Promise.all([
                db.collection("orders").get(),
                db.collection("products").get(),
                db.collection("coupons").where("isActive", "==", true).get(),
            ]);

            let totalRevenue = 0;
            let totalOrders = 0;
            let paidOrders = 0;

            ordersSnap.forEach((doc) => {
                const order = doc.data();
                totalOrders++;
                if (order.paymentStatus === "paid") {
                    paidOrders++;
                    totalRevenue += order.total || 0;
                }
            });

            // Count out-of-stock variants
            let outOfStockCount = 0;
            for (const productDoc of productsSnap.docs) {
                const variantsSnap = await productDoc.ref
                    .collection("variants")
                    .where("stock", "==", 0)
                    .get();
                outOfStockCount += variantsSnap.size;
            }

            res.json({
                success: true,
                data: {
                    totalRevenue: Math.round(totalRevenue),
                    totalOrders,
                    paidOrders,
                    outOfStockVariants: outOfStockCount,
                    activeCoupons: couponsSnap.size,
                    totalProducts: productsSnap.size,
                },
            });
        } catch (error: any) {
            throw ApiError.internal("Failed to get dashboard stats");
        }
    }
);

// ═══════════════════════════════════════════════════════════════════════════
// ALL ORDERS (Admin view)
// ═══════════════════════════════════════════════════════════════════════════

// GET /admin/orders - Get all orders
router.get(
    "/orders",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { status, limit: limitStr } = req.query;

            let query: FirebaseFirestore.Query = db
                .collection("orders")
                .orderBy("createdAt", "desc");

            if (status) {
                query = query.where("orderStatus", "==", status);
            }

            const limit = Math.min(parseInt(limitStr as string) || 50, 100);
            query = query.limit(limit);

            const snapshot = await query.get();
            const orders = snapshot.docs.map((doc) => doc.data());

            res.json({
                success: true,
                data: orders,
            });
        } catch (error: any) {
            throw ApiError.internal("Failed to get orders");
        }
    }
);

export default router;
