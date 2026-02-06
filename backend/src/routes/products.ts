// ═══════════════════════════════════════════════════════════════════════════
// PRODUCT ROUTES - Mongoose Version
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from "express";
import Product from "../models/Product";
import { verifyToken, requireAdmin, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { generateUniqueSlug } from "../utils/helpers";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// POST /products - Create Product (Admin only)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        try {
            const data = req.body;

            // Generate unique slug
            const shareSlug = await generateUniqueSlug(data.name);

            const product = await Product.create({
                ...data,
                shareSlug
            });

            res.status(201).json({
                success: true,
                data: product
            });
        } catch (error) {
            next(error);
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /products - List all products (Public)
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { category, featured, limit = 50 } = req.query;

        let filter: any = { isActive: true };
        if (category) filter.categoryId = category;
        if (featured === 'true') filter.featured = true;

        const products = await Product.find(filter)
            .limit(Number(limit))
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: products
        });
    } catch (error) {
        next(error);
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /products/:id - Get Product (Public)
// ─────────────────────────────────────────────────────────────────────────────
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) throw ApiError.notFound("Product not found");

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        next(error);
    }
});

export default router;
