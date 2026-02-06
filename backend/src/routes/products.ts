// ═══════════════════════════════════════════════════════════════════════════
// PRODUCT ROUTES
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Request, Response } from "express";
import * as admin from "firebase-admin";
import { getFirestore } from "../config/firebase";
import { verifyToken, requireAdmin, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import {
    generateUniqueSlug,
    validateRequired,
    validatePositiveNumber,
} from "../utils/helpers";

const router = Router();
const db = getFirestore();

// ─────────────────────────────────────────────────────────────────────────────
// POST /products - Create Product (Admin only)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const data = req.body;

            validateRequired(data, ["name", "description", "categoryId", "originalPrice"]);

            const originalPrice = validatePositiveNumber(data.originalPrice, "originalPrice");
            const discountedPrice = data.discountedPrice
                ? validatePositiveNumber(data.discountedPrice, "discountedPrice")
                : originalPrice;

            if (discountedPrice > originalPrice) {
                throw ApiError.badRequest("Discounted price cannot exceed original price.");
            }

            // Verify category exists
            const categoryDoc = await db.collection("categories").doc(data.categoryId).get();
            if (!categoryDoc.exists) {
                throw ApiError.notFound(`Category ${data.categoryId} does not exist.`);
            }

            // Generate unique share slug
            const shareSlug = await generateUniqueSlug(data.name);

            const productRef = db.collection("products").doc();
            const now = admin.firestore.FieldValue.serverTimestamp();

            const productData = {
                id: productRef.id,
                name: data.name.trim(),
                description: data.description.trim(),
                categoryId: data.categoryId,
                images: data.images || [],
                originalPrice,
                discountedPrice,
                isActive: data.isActive !== false,
                featured: data.featured === true,
                shareSlug,
                createdAt: now,
                updatedAt: now,
            };

            // Create product + variants in a batch
            const batch = db.batch();
            batch.set(productRef, productData);

            // Create variants if provided
            const variants = data.variants || [];
            for (const v of variants) {
                if (!v.size || !v.color) {
                    throw ApiError.badRequest("Each variant must have size and color.");
                }
                const stock = validatePositiveNumber(v.stock ?? 0, "variant stock");
                const variantRef = productRef.collection("variants").doc();
                batch.set(variantRef, {
                    id: variantRef.id,
                    productId: productRef.id,
                    size: v.size.trim(),
                    color: v.color.trim(),
                    stock: Math.floor(stock),
                    sku: v.sku || "",
                });
            }

            await batch.commit();

            console.log(`Product created: ${productRef.id} slug: ${shareSlug}`);

            res.status(201).json({
                success: true,
                data: {
                    productId: productRef.id,
                    shareSlug,
                },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Create product error:", error);
            throw ApiError.internal("Failed to create product");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// PUT /products/:productId - Update Product (Admin only)
// ─────────────────────────────────────────────────────────────────────────────
router.put(
    "/:productId",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { productId } = req.params;
            const data = req.body;

            const productRef = db.collection("products").doc(productId);
            const productDoc = await productRef.get();

            if (!productDoc.exists) {
                throw ApiError.notFound("Product not found.");
            }

            const updateData: Record<string, any> = {
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            };

            // Only update provided fields
            if (data.name !== undefined) {
                updateData.name = data.name.trim();
                // Regenerate slug if name changed
                if (data.name !== productDoc.data()?.name) {
                    updateData.shareSlug = await generateUniqueSlug(data.name);
                }
            }
            if (data.description !== undefined) {
                updateData.description = data.description.trim();
            }
            if (data.categoryId !== undefined) {
                updateData.categoryId = data.categoryId;
            }
            if (data.images !== undefined) {
                updateData.images = data.images;
            }
            if (data.originalPrice !== undefined) {
                updateData.originalPrice = validatePositiveNumber(data.originalPrice, "originalPrice");
            }
            if (data.discountedPrice !== undefined) {
                updateData.discountedPrice = validatePositiveNumber(data.discountedPrice, "discountedPrice");
            }
            if (data.isActive !== undefined) {
                updateData.isActive = Boolean(data.isActive);
            }
            if (data.featured !== undefined) {
                updateData.featured = Boolean(data.featured);
            }

            await productRef.update(updateData);

            console.log(`Product updated: ${productId}`);

            res.json({
                success: true,
                data: { message: "Product updated successfully" },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Update product error:", error);
            throw ApiError.internal("Failed to update product");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// PUT /products/:productId/variants/:variantId/stock - Update Variant Stock
// ─────────────────────────────────────────────────────────────────────────────
router.put(
    "/:productId/variants/:variantId/stock",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { productId, variantId } = req.params;
            const { stock } = req.body;

            if (stock === undefined) {
                throw ApiError.badRequest("Stock value is required.");
            }

            const stockValue = Math.floor(validatePositiveNumber(stock, "stock"));

            const variantRef = db
                .collection("products")
                .doc(productId)
                .collection("variants")
                .doc(variantId);

            const variantDoc = await variantRef.get();
            if (!variantDoc.exists) {
                throw ApiError.notFound("Variant not found.");
            }

            await variantRef.update({ stock: stockValue });

            console.log(`Variant stock updated: ${variantId} -> ${stockValue}`);

            res.json({
                success: true,
                data: { message: "Stock updated successfully" },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Update variant stock error:", error);
            throw ApiError.internal("Failed to update stock");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /products/slug/:slug - Get Product by Share Slug (Public)
// ─────────────────────────────────────────────────────────────────────────────
router.get("/slug/:slug", async (req: Request, res: Response) => {
    try {
        const { slug } = req.params;

        if (!slug) {
            throw ApiError.badRequest("Slug is required.");
        }

        const snapshot = await db
            .collection("products")
            .where("shareSlug", "==", slug)
            .where("isActive", "==", true)
            .limit(1)
            .get();

        if (snapshot.empty) {
            throw ApiError.notFound("Product not found.");
        }

        const product = snapshot.docs[0].data();

        // Fetch variants
        const variantsSnapshot = await db
            .collection("products")
            .doc(product.id)
            .collection("variants")
            .get();

        const variants = variantsSnapshot.docs.map((d) => d.data());

        res.json({
            success: true,
            data: { ...product, variants },
        });
    } catch (error: any) {
        if (error instanceof ApiError) throw error;
        console.error("Get product by slug error:", error);
        throw ApiError.internal("Failed to get product");
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /products/:productId - Get Product by ID (Public)
// ─────────────────────────────────────────────────────────────────────────────
router.get("/:productId", async (req: Request, res: Response) => {
    try {
        const { productId } = req.params;

        const productDoc = await db.collection("products").doc(productId).get();

        if (!productDoc.exists) {
            throw ApiError.notFound("Product not found.");
        }

        const product = productDoc.data();

        // Fetch variants
        const variantsSnapshot = await db
            .collection("products")
            .doc(productId)
            .collection("variants")
            .get();

        const variants = variantsSnapshot.docs.map((d) => d.data());

        res.json({
            success: true,
            data: { ...product, variants },
        });
    } catch (error: any) {
        if (error instanceof ApiError) throw error;
        console.error("Get product error:", error);
        throw ApiError.internal("Failed to get product");
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /products - List all products (Public)
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", async (req: Request, res: Response) => {
    try {
        const { category, featured, active, limit: limitStr } = req.query;

        let query: FirebaseFirestore.Query = db.collection("products");

        // Apply filters
        if (category) {
            query = query.where("categoryId", "==", category);
        }
        if (featured === "true") {
            query = query.where("featured", "==", true);
        }
        if (active !== "false") {
            query = query.where("isActive", "==", true);
        }

        // Apply limit
        const limit = Math.min(parseInt(limitStr as string) || 50, 100);
        query = query.limit(limit);

        const snapshot = await query.get();
        const products = snapshot.docs.map((doc) => doc.data());

        res.json({
            success: true,
            data: products,
        });
    } catch (error: any) {
        console.error("List products error:", error);
        throw ApiError.internal("Failed to list products");
    }
});

export default router;
