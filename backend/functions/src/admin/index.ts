import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { requireAdmin } from "../middleware/auth";
import { validateRequired, validatePositiveNumber } from "../utils/helpers";
import slugify from "slugify";

const db = admin.firestore();

// ═══════════════════════════════════════════════
// CATEGORY MANAGEMENT
// ═══════════════════════════════════════════════

export const createCategory = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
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

    return { success: true, categoryId: ref.id };
  });

export const updateCategory = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
    validateRequired(data, ["categoryId"]);

    const ref = db.collection("categories").doc(data.categoryId);
    const doc = await ref.get();
    if (!doc.exists) {
      throw new functions.https.HttpsError("not-found", "Category not found.");
    }

    const updateData: Record<string, any> = {};
    if (data.name !== undefined) {
      updateData.name = data.name.trim();
      updateData.slug = slugify(data.name, { lower: true, strict: true });
    }
    if (data.image !== undefined) updateData.image = data.image;
    if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);

    await ref.update(updateData);
    return { success: true };
  });

export const deleteCategory = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
    validateRequired(data, ["categoryId"]);

    // Check if products exist in this category
    const products = await db
      .collection("products")
      .where("categoryId", "==", data.categoryId)
      .limit(1)
      .get();

    if (!products.empty) {
      throw new functions.https.HttpsError(
        "failed-precondition",
        "Cannot delete category with existing products. Reassign products first."
      );
    }

    await db.collection("categories").doc(data.categoryId).delete();
    return { success: true };
  });

// ═══════════════════════════════════════════════
// BANNER MANAGEMENT
// ═══════════════════════════════════════════════

export const createBanner = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
    validateRequired(data, ["imageUrl", "placement"]);

    const validPlacements = [
      "hero",
      "shop-hero",
      "scrolling",
      "middle-offer",
      "footer-above",
    ];
    if (!validPlacements.includes(data.placement)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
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

    return { success: true, bannerId: ref.id };
  });

export const updateBanner = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
    validateRequired(data, ["bannerId"]);

    const ref = db.collection("banners").doc(data.bannerId);
    const doc = await ref.get();
    if (!doc.exists) {
      throw new functions.https.HttpsError("not-found", "Banner not found.");
    }

    const updateData: Record<string, any> = {};
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.link !== undefined) updateData.link = data.link;
    if (data.placement !== undefined) updateData.placement = data.placement;
    if (data.text !== undefined) updateData.text = data.text;
    if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);

    await ref.update(updateData);
    return { success: true };
  });

export const deleteBanner = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
    validateRequired(data, ["bannerId"]);
    await db.collection("banners").doc(data.bannerId).delete();
    return { success: true };
  });

// ═══════════════════════════════════════════════
// COUPON MANAGEMENT
// ═══════════════════════════════════════════════

export const createCoupon = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
    validateRequired(data, ["code", "type", "value"]);

    const code = data.code.toUpperCase().trim();

    // Check for duplicate code
    const existing = await db
      .collection("coupons")
      .where("code", "==", code)
      .limit(1)
      .get();

    if (!existing.empty) {
      throw new functions.https.HttpsError(
        "already-exists",
        `Coupon code "${code}" already exists.`
      );
    }

    if (!["percentage", "flat"].includes(data.type)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Coupon type must be 'percentage' or 'flat'."
      );
    }

    const value = validatePositiveNumber(data.value, "value");
    if (data.type === "percentage" && value > 100) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Percentage discount cannot exceed 100."
      );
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

    return { success: true, couponId: ref.id };
  });

export const updateCoupon = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
    validateRequired(data, ["couponId"]);

    const ref = db.collection("coupons").doc(data.couponId);
    const doc = await ref.get();
    if (!doc.exists) {
      throw new functions.https.HttpsError("not-found", "Coupon not found.");
    }

    const updateData: Record<string, any> = {};
    if (data.value !== undefined)
      updateData.value = validatePositiveNumber(data.value, "value");
    if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);
    if (data.minOrderValue !== undefined)
      updateData.minOrderValue = validatePositiveNumber(
        data.minOrderValue,
        "minOrderValue"
      );
    if (data.expiryDate !== undefined)
      updateData.expiryDate = admin.firestore.Timestamp.fromDate(
        new Date(data.expiryDate)
      );

    await ref.update(updateData);
    return { success: true };
  });

export const deleteCoupon = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
    validateRequired(data, ["couponId"]);
    await db.collection("coupons").doc(data.couponId).delete();
    return { success: true };
  });

// ═══════════════════════════════════════════════
// CONFIG MANAGEMENT (shipping, tax, payment, shiprocket, branding)
// ═══════════════════════════════════════════════

export const updateConfig = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);
    validateRequired(data, ["configType"]);

    const validTypes = [
      "shipping",
      "tax",
      "payment",
      "shiprocket",
      "branding",
    ];
    if (!validTypes.includes(data.configType)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        `Invalid config type. Must be one of: ${validTypes.join(", ")}`
      );
    }

    const configRef = db.collection("config").doc(data.configType);

    // Type-specific validation
    switch (data.configType) {
      case "shipping": {
        const update: Record<string, any> = {};
        if (data.baseCharge !== undefined)
          update.baseCharge = validatePositiveNumber(
            data.baseCharge,
            "baseCharge"
          );
        if (data.perKgCharge !== undefined)
          update.perKgCharge = validatePositiveNumber(
            data.perKgCharge,
            "perKgCharge"
          );
        if (data.freeShippingAbove !== undefined)
          update.freeShippingAbove = validatePositiveNumber(
            data.freeShippingAbove,
            "freeShippingAbove"
          );
        if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
        await configRef.set(update, { merge: true });
        break;
      }

      case "tax": {
        const update: Record<string, any> = {};
        if (data.name !== undefined) update.name = data.name;
        if (data.type !== undefined) {
          if (!["percentage", "flat"].includes(data.type)) {
            throw new functions.https.HttpsError(
              "invalid-argument",
              "Tax type must be 'percentage' or 'flat'."
            );
          }
          update.type = data.type;
        }
        if (data.value !== undefined)
          update.value = validatePositiveNumber(data.value, "value");
        if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
        await configRef.set(update, { merge: true });
        break;
      }

      case "payment": {
        const update: Record<string, any> = {};
        if (data.oakyaApiKey !== undefined) update.oakyaApiKey = data.oakyaApiKey;
        if (data.oakyaApiSecret !== undefined)
          update.oakyaApiSecret = data.oakyaApiSecret;
        if (data.oakyaWebhookSecret !== undefined)
          update.oakyaWebhookSecret = data.oakyaWebhookSecret;
        if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
        await configRef.set(update, { merge: true });
        break;
      }

      case "shiprocket": {
        const update: Record<string, any> = {};
        if (data.email !== undefined) update.email = data.email;
        if (data.password !== undefined) update.password = data.password;
        if (data.pickupPincode !== undefined)
          update.pickupPincode = data.pickupPincode;
        if (data.pickupLocation !== undefined)
          update.pickupLocation = data.pickupLocation;
        if (data.isActive !== undefined) update.isActive = Boolean(data.isActive);
        await configRef.set(update, { merge: true });
        break;
      }

      case "branding": {
        const update: Record<string, any> = {};
        if (data.storeName !== undefined) update.storeName = data.storeName;
        if (data.supportEmail !== undefined)
          update.supportEmail = data.supportEmail;
        if (data.logoUrl !== undefined) update.logoUrl = data.logoUrl;
        await configRef.set(update, { merge: true });
        break;
      }
    }

    functions.logger.info(`Config updated: ${data.configType}`);
    return { success: true };
  });

// ═══════════════════════════════════════════════
// ADMIN DASHBOARD STATS
// ═══════════════════════════════════════════════
export const getDashboardStats = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);

    const [ordersSnap, productsSnap, couponsSnap] = await Promise.all([
      db.collection("orders").get(),
      db.collection("products").get(),
      db
        .collection("coupons")
        .where("isActive", "==", true)
        .get(),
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

    return {
      totalRevenue: Math.round(totalRevenue),
      totalOrders,
      paidOrders,
      outOfStockVariants: outOfStockCount,
      activeCoupons: couponsSnap.size,
      totalProducts: productsSnap.size,
    };
  });
