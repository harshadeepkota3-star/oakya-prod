// ═══════════════════════════════════════════════════════════════════════════
// ADMIN ROUTES - Standalone MERN Version
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Response } from "express";
import slugify from "slugify";
import { verifyToken, requireAdmin, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { validateRequired, validatePositiveNumber } from "../utils/helpers";
import Category from "../models/Category";
import Product from "../models/Product";
import Banner from "../models/Banner";
import Coupon from "../models/Coupon";
import Setting from "../models/Setting";
import Order from "../models/Order";

const router = Router();

// ═══════════════════════════════════════════════════════════════════════════
// CATEGORY MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

router.post("/categories", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const data = req.body;
        validateRequired(data, ["name"]);

        const category = new Category({
            name: data.name.trim(),
            slug: slugify(data.name, { lower: true, strict: true }),
            image: data.image || "",
            isActive: data.isActive !== false,
        });

        await category.save();
        res.status(201).json({ success: true, data: { categoryId: category._id } });
    } catch (error: any) {
        if (error.code === 11000) throw ApiError.conflict("Category slug already exists.");
        throw ApiError.internal("Failed to create category");
    }
});

router.put("/categories/:categoryId", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { categoryId } = req.params;
        const data = req.body;

        const updateData: any = {};
        if (data.name) {
            updateData.name = data.name.trim();
            updateData.slug = slugify(data.name, { lower: true, strict: true });
        }
        if (data.image !== undefined) updateData.image = data.image;
        if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);

        const category = await Category.findByIdAndUpdate(categoryId, updateData, { new: true });
        if (!category) throw ApiError.notFound("Category not found.");

        res.json({ success: true, data: { message: "Category updated" } });
    } catch (error: any) {
        if (error instanceof ApiError) throw error;
        throw ApiError.internal("Failed to update category");
    }
});

router.delete("/categories/:categoryId", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { categoryId } = req.params;

        const productExists = await Product.findOne({ categoryId });
        if (productExists) {
            throw ApiError.preconditionFailed("Cannot delete category with existing products.");
        }

        const category = await Category.findByIdAndDelete(categoryId);
        if (!category) throw ApiError.notFound("Category not found.");

        res.json({ success: true, data: { message: "Category deleted" } });
    } catch (error: any) {
        if (error instanceof ApiError) throw error;
        throw ApiError.internal("Failed to delete category");
    }
});

router.get("/categories", verifyToken, requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    try {
        const categories = await Category.find();
        res.json({ success: true, data: categories });
    } catch (error: any) {
        throw ApiError.internal("Failed to list categories");
    }
});

// ═══════════════════════════════════════════════════════════════════════════
// BANNER MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

router.post("/banners", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const data = req.body;
        validateRequired(data, ["imageUrl", "placement"]);

        const banner = new Banner({
            imageUrl: data.imageUrl,
            link: data.link || "",
            placement: data.placement,
            text: data.text || "",
            isActive: data.isActive !== false,
        });

        await banner.save();
        res.status(201).json({ success: true, data: { bannerId: banner._id } });
    } catch (error: any) {
        throw ApiError.internal("Failed to create banner");
    }
});

router.get("/banners", verifyToken, requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    try {
        const banners = await Banner.find();
        res.json({ success: true, data: banners });
    } catch (error: any) {
        throw ApiError.internal("Failed to list banners");
    }
});

router.delete("/banners/:bannerId", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { bannerId } = req.params;
        await Banner.findByIdAndDelete(bannerId);
        res.json({ success: true, data: { message: "Banner deleted" } });
    } catch (error: any) {
        throw ApiError.internal("Failed to delete banner");
    }
});

// ═══════════════════════════════════════════════════════════════════════════
// COUPON MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

router.post("/coupons", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const data = req.body;
        validateRequired(data, ["code", "type", "value"]);

        const coupon = new Coupon({
            code: data.code.toUpperCase().trim(),
            type: data.type,
            value: validatePositiveNumber(data.value, "value"),
            minOrderValue: data.minOrderValue || 0,
            isActive: data.isActive !== false,
            expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
        });

        await coupon.save();
        res.status(201).json({ success: true, data: { couponId: coupon._id } });
    } catch (error: any) {
        if (error.code === 11000) throw ApiError.conflict("Coupon code already exists.");
        throw ApiError.internal("Failed to create coupon");
    }
});

router.get("/coupons", verifyToken, requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    try {
        const coupons = await Coupon.find();
        res.json({ success: true, data: coupons });
    } catch (error: any) {
        throw ApiError.internal("Failed to list coupons");
    }
});

// ═══════════════════════════════════════════════════════════════════════════
// DASHBOARD STATS
// ═══════════════════════════════════════════════════════════════════════════

router.get("/dashboard/stats", verifyToken, requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    try {
        const [orders, products, activeCouponsCount] = await Promise.all([
            Order.find(),
            Product.find(),
            Coupon.countDocuments({ isActive: true }),
        ]);

        let totalRevenue = 0;
        let paidOrders = 0;

        orders.forEach((order: any) => {
            if (order.paymentStatus === "paid") {
                paidOrders++;
                totalRevenue += order.totalAmount || 0;
            }
        });

        // Simplified out of stock check
        let outOfStockCount = 0;
        products.forEach((p: any) => {
            p.variants?.forEach((v: any) => {
                if (v.stock <= 0) outOfStockCount++;
            });
        });

        res.json({
            success: true,
            data: {
                totalRevenue: Math.round(totalRevenue),
                totalOrders: orders.length,
                paidOrders,
                outOfStockVariants: outOfStockCount,
                activeCoupons: activeCouponsCount,
                totalProducts: products.length,
            },
        });
    } catch (error: any) {
        throw ApiError.internal("Failed to get dashboard stats");
    }
});

// ═══════════════════════════════════════════════════════════════════════════
// CONFIG MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

router.put("/config/:configType", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { configType } = req.params;
        const data = req.body;

        await Setting.findOneAndUpdate(
            { key: configType },
            { value: data },
            { upsert: true, new: true }
        );

        res.json({ success: true, data: { message: `${configType} config updated` } });
    } catch (error: any) {
        throw ApiError.internal("Failed to update config");
    }
});

router.get("/config/:configType", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { configType } = req.params;
        const setting = await Setting.findOne({ key: configType });

        res.json({
            success: true,
            data: setting ? setting.value : {},
        });
    } catch (error: any) {
        throw ApiError.internal("Failed to get config");
    }
});

// ═══════════════════════════════════════════════════════════════════════════
// ALL ORDERS
// ═══════════════════════════════════════════════════════════════════════════

router.get("/orders", verifyToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { status, limit = 50 } = req.query;
        let filter: any = {};
        if (status) filter.orderStatus = status;

        const orders = await Order.find(filter)
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .populate('userId', 'name email');

        res.json({ success: true, data: orders });
    } catch (error: any) {
        throw ApiError.internal("Failed to get orders");
    }
});

export default router;
