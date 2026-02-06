import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { requireAdmin } from "../middleware/auth";
import {
  generateUniqueSlug,
  validateRequired,
  validatePositiveNumber,
} from "../utils/helpers";

const db = admin.firestore();

// ─────────────────────────────────────────────
// CREATE PRODUCT (Admin only)
// ─────────────────────────────────────────────
export const createProduct = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);

    validateRequired(data, [
      "name",
      "description",
      "categoryId",
      "originalPrice",
    ]);

    const originalPrice = validatePositiveNumber(
      data.originalPrice,
      "originalPrice"
    );
    const discountedPrice = data.discountedPrice
      ? validatePositiveNumber(data.discountedPrice, "discountedPrice")
      : originalPrice;

    if (discountedPrice > originalPrice) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Discounted price cannot exceed original price."
      );
    }

    // Verify category exists
    const categoryDoc = await db
      .collection("categories")
      .doc(data.categoryId)
      .get();
    if (!categoryDoc.exists) {
      throw new functions.https.HttpsError(
        "not-found",
        `Category ${data.categoryId} does not exist.`
      );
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
        throw new functions.https.HttpsError(
          "invalid-argument",
          "Each variant must have size and color."
        );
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

    functions.logger.info(`Product created: ${productRef.id} slug: ${shareSlug}`);
    return { success: true, productId: productRef.id, shareSlug };
  });

// ─────────────────────────────────────────────
// UPDATE PRODUCT (Admin only)
// ─────────────────────────────────────────────
export const updateProduct = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);

    validateRequired(data, ["productId"]);

    const productRef = db.collection("products").doc(data.productId);
    const productDoc = await productRef.get();

    if (!productDoc.exists) {
      throw new functions.https.HttpsError(
        "not-found",
        "Product not found."
      );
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
    if (data.description !== undefined)
      updateData.description = data.description.trim();
    if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;
    if (data.images !== undefined) updateData.images = data.images;
    if (data.originalPrice !== undefined)
      updateData.originalPrice = validatePositiveNumber(
        data.originalPrice,
        "originalPrice"
      );
    if (data.discountedPrice !== undefined)
      updateData.discountedPrice = validatePositiveNumber(
        data.discountedPrice,
        "discountedPrice"
      );
    if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);
    if (data.featured !== undefined) updateData.featured = Boolean(data.featured);

    await productRef.update(updateData);

    functions.logger.info(`Product updated: ${data.productId}`);
    return { success: true };
  });

// ─────────────────────────────────────────────
// UPDATE VARIANT STOCK (Admin only)
// ─────────────────────────────────────────────
export const updateVariantStock = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);

    validateRequired(data, ["productId", "variantId", "stock"]);

    const stock = Math.floor(
      validatePositiveNumber(data.stock, "stock")
    );

    const variantRef = db
      .collection("products")
      .doc(data.productId)
      .collection("variants")
      .doc(data.variantId);

    const variantDoc = await variantRef.get();
    if (!variantDoc.exists) {
      throw new functions.https.HttpsError("not-found", "Variant not found.");
    }

    await variantRef.update({ stock });

    functions.logger.info(
      `Variant stock updated: ${data.variantId} -> ${stock}`
    );
    return { success: true };
  });

// ─────────────────────────────────────────────
// GET PRODUCT BY SHARE SLUG (Public)
// ─────────────────────────────────────────────
export const getProductBySlug = functions
  .region("asia-south1")
  .https.onCall(async (data) => {
    const { slug } = data;
    if (!slug) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Slug is required."
      );
    }

    const snapshot = await db
      .collection("products")
      .where("shareSlug", "==", slug)
      .where("isActive", "==", true)
      .limit(1)
      .get();

    if (snapshot.empty) {
      throw new functions.https.HttpsError("not-found", "Product not found.");
    }

    const product = snapshot.docs[0].data();

    // Fetch variants
    const variantsSnapshot = await db
      .collection("products")
      .doc(product.id)
      .collection("variants")
      .get();

    const variants = variantsSnapshot.docs.map((d) => d.data());

    return { ...product, variants };
  });
