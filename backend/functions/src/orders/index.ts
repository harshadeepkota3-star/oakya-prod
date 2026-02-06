import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { requireAuth, requireAdmin } from "../middleware/auth";
import {
  validateRequired,
  calculateTax,
  calculateShipping,
  calculateDiscount,
  roundToTwo,
} from "../utils/helpers";
import { CreateOrderRequest, OrderItem, AddressSnapshot } from "../types";

const db = admin.firestore();

// ─────────────────────────────────────────────
// CREATE ORDER (Authenticated user)
//
// CRITICAL FLOW:
// 1. Validate all items exist and have sufficient stock
// 2. Lock prices from product docs (no client-side price trust)
// 3. Reduce stock atomically per variant
// 4. Create order with paymentStatus: "pending"
// 5. On ANY failure: restore all stock decrements
// ─────────────────────────────────────────────
export const createOrder = functions
  .region("asia-south1")
  .https.onCall(async (data: CreateOrderRequest, context) => {
    const uid = requireAuth(context);

    validateRequired(data as any, ["items", "addressId"]);

    if (!Array.isArray(data.items) || data.items.length === 0) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Order must contain at least one item."
      );
    }

    if (data.items.length > 20) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Maximum 20 items per order."
      );
    }

    // ── STEP 1: Fetch address ──
    const addressDoc = await db
      .collection("addresses")
      .doc(data.addressId)
      .get();

    if (!addressDoc.exists || addressDoc.data()?.userId !== uid) {
      throw new functions.https.HttpsError(
        "not-found",
        "Address not found or doesn't belong to you."
      );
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
        throw new functions.https.HttpsError(
          "not-found",
          "Invalid or expired coupon code."
        );
      }

      const coupon = couponSnapshot.docs[0].data();
      const now = admin.firestore.Timestamp.now();

      if (coupon.expiryDate && coupon.expiryDate.toMillis() < now.toMillis()) {
        throw new functions.https.HttpsError(
          "failed-precondition",
          "Coupon has expired."
        );
      }

      couponData = coupon;
    }

    // ── STEP 4: ATOMIC stock validation + reduction via transaction ──
    const orderRef = db.collection("orders").doc();
    const stockDecrements: Array<{
      ref: FirebaseFirestore.DocumentReference;
      quantity: number;
    }> = [];

    try {
      const orderData = await db.runTransaction(async (txn) => {
        const orderItems: OrderItem[] = [];
        let subtotal = 0;

        // Validate each item
        for (const item of data.items) {
          if (!item.productId || !item.variantId || !item.quantity) {
            throw new functions.https.HttpsError(
              "invalid-argument",
              "Each item must have productId, variantId, and quantity."
            );
          }

          if (item.quantity < 1 || item.quantity > 10) {
            throw new functions.https.HttpsError(
              "invalid-argument",
              `Quantity must be 1-10. Got: ${item.quantity}`
            );
          }

          const qty = Math.floor(item.quantity);

          // Fetch product (server-side price truth)
          const productRef = db.collection("products").doc(item.productId);
          const productDoc = await txn.get(productRef);

          if (!productDoc.exists || !productDoc.data()?.isActive) {
            throw new functions.https.HttpsError(
              "not-found",
              `Product ${item.productId} is unavailable.`
            );
          }

          const product = productDoc.data()!;

          // Fetch variant
          const variantRef = productRef
            .collection("variants")
            .doc(item.variantId);
          const variantDoc = await txn.get(variantRef);

          if (!variantDoc.exists) {
            throw new functions.https.HttpsError(
              "not-found",
              `Variant ${item.variantId} not found for product ${product.name}.`
            );
          }

          const variant = variantDoc.data()!;

          // CRITICAL: Stock check
          if (variant.stock < qty) {
            throw new functions.https.HttpsError(
              "resource-exhausted",
              `Insufficient stock for ${product.name} (${variant.size}/${variant.color}). Available: ${variant.stock}, requested: ${qty}`
            );
          }

          // Decrement stock atomically
          txn.update(variantRef, {
            stock: admin.firestore.FieldValue.increment(-qty),
          });

          stockDecrements.push({ ref: variantRef, quantity: qty });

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
        const tax = calculateTax(
          taxableAmount,
          taxConfig as any
        );
        const shipping = calculateShipping(
          subtotal,
          shippingConfig as any
        );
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

      functions.logger.info(`Order created: ${orderRef.id} by user ${uid}`);
      return {
        success: true,
        orderId: orderRef.id,
        total: orderData.total,
        subtotal: orderData.subtotal,
        discount: orderData.discount,
        tax: orderData.tax,
        shipping: orderData.shipping,
      };
    } catch (error: any) {
      // ── STOCK RESTORATION on failure ──
      // If the transaction itself failed, Firestore auto-rolls back.
      // But if error happened AFTER transaction commit (unlikely here),
      // we'd need manual restoration. The transaction pattern above
      // ensures atomicity - if any step fails, nothing commits.
      functions.logger.error("Order creation failed", { error: error.message });
      throw error;
    }
  });

// ─────────────────────────────────────────────
// UPDATE ORDER STATUS (Admin only)
// Enforces immutability after payment success
// ─────────────────────────────────────────────
export const updateOrderStatus = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);

    validateRequired(data, ["orderId", "orderStatus"]);

    const validStatuses = [
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!validStatuses.includes(data.orderStatus)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        `Invalid status. Must be one of: ${validStatuses.join(", ")}`
      );
    }

    const orderRef = db.collection("orders").doc(data.orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      throw new functions.https.HttpsError("not-found", "Order not found.");
    }

    const order = orderDoc.data()!;

    // Immutability enforcement: can't modify delivered/cancelled orders
    if (["delivered", "cancelled"].includes(order.orderStatus)) {
      throw new functions.https.HttpsError(
        "failed-precondition",
        `Cannot modify order in ${order.orderStatus} state.`
      );
    }

    // If cancelling: restore stock
    if (data.orderStatus === "cancelled" && order.paymentStatus !== "paid") {
      await restoreOrderStock(order);
    }

    await orderRef.update({
      orderStatus: data.orderStatus,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    functions.logger.info(
      `Order ${data.orderId} status -> ${data.orderStatus}`
    );
    return { success: true };
  });

// ─────────────────────────────────────────────
// CANCEL ORDER (User - only if pending/confirmed)
// ─────────────────────────────────────────────
export const cancelOrder = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    const uid = requireAuth(context);

    validateRequired(data, ["orderId"]);

    const orderRef = db.collection("orders").doc(data.orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      throw new functions.https.HttpsError("not-found", "Order not found.");
    }

    const order = orderDoc.data()!;

    if (order.userId !== uid) {
      throw new functions.https.HttpsError(
        "permission-denied",
        "This is not your order."
      );
    }

    if (!["pending", "confirmed"].includes(order.orderStatus)) {
      throw new functions.https.HttpsError(
        "failed-precondition",
        `Cannot cancel order in ${order.orderStatus} state.`
      );
    }

    // Restore stock
    await restoreOrderStock(order);

    await orderRef.update({
      orderStatus: "cancelled",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    functions.logger.info(`Order ${data.orderId} cancelled by user ${uid}`);
    return { success: true };
  });

// ─────────────────────────────────────────────
// STOCK RESTORATION HELPER
// ─────────────────────────────────────────────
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
  functions.logger.info(`Stock restored for order ${order.id}`);
}
