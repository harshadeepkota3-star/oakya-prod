import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import fetch from "node-fetch";
import { requireAdmin } from "../middleware/auth";
import { validateRequired } from "../utils/helpers";

const db = admin.firestore();

// ─────────────────────────────────────────────
// HELPER: Authenticate with Shiprocket
// ─────────────────────────────────────────────
async function getShiprocketToken(): Promise<string> {
  const configDoc = await db.collection("config").doc("shiprocket").get();
  if (!configDoc.exists || !configDoc.data()?.isActive) {
    throw new functions.https.HttpsError(
      "failed-precondition",
      "Shiprocket is not configured."
    );
  }

  const config = configDoc.data()!;

  const response = await fetch(
    "https://apiv2.shiprocket.in/v1/external/auth/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: config.email,
        password: config.password,
      }),
    }
  );

  if (!response.ok) {
    functions.logger.error("Shiprocket auth failed", {
      status: response.status,
    });
    throw new functions.https.HttpsError(
      "internal",
      "Shiprocket authentication failed."
    );
  }

  const data = (await response.json()) as any;
  return data.token;
}

// ─────────────────────────────────────────────
// HELPER: Get Shiprocket config
// ─────────────────────────────────────────────
async function getShiprocketConfig(): Promise<{
  pickupPincode: string;
  pickupLocation: string;
}> {
  const configDoc = await db.collection("config").doc("shiprocket").get();
  const config = configDoc.data()!;
  return {
    pickupPincode: config.pickupPincode || "110001",
    pickupLocation: config.pickupLocation || "Primary",
  };
}

// ─────────────────────────────────────────────
// CREATE SHIPROCKET ORDER (Admin only)
//
// Only for orders with paymentStatus: "paid"
// Maps our order data to Shiprocket's format
// ─────────────────────────────────────────────
export const createShipment = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);

    validateRequired(data, ["orderId"]);

    const orderRef = db.collection("orders").doc(data.orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      throw new functions.https.HttpsError("not-found", "Order not found.");
    }

    const order = orderDoc.data()!;

    // Guard: only ship paid orders
    if (order.paymentStatus !== "paid") {
      throw new functions.https.HttpsError(
        "failed-precondition",
        `Cannot ship order with payment status: ${order.paymentStatus}`
      );
    }

    // Guard: don't re-ship
    if (order.shiprocketOrderId) {
      throw new functions.https.HttpsError(
        "already-exists",
        "Shipment already created for this order."
      );
    }

    const token = await getShiprocketToken();
    const srConfig = await getShiprocketConfig();

    // Map items to Shiprocket format
    const orderItems = order.items.map((item: any) => ({
      name: item.name,
      sku: `${item.productId}-${item.variantId}`,
      units: item.quantity,
      selling_price: item.price.toString(),
      discount: "0",
      tax: "0",
      hsn: "",
    }));

    const now = new Date();
    const orderDate = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(
      now.getHours()
    ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const shiprocketPayload = {
      order_id: order.id,
      order_date: orderDate,
      pickup_location: srConfig.pickupLocation,
      billing_customer_name: order.addressSnapshot.name.split(" ")[0],
      billing_last_name:
        order.addressSnapshot.name.split(" ").slice(1).join(" ") || "",
      billing_address: order.addressSnapshot.addressLine1,
      billing_address_2: order.addressSnapshot.addressLine2 || "",
      billing_city: order.addressSnapshot.city,
      billing_pincode: order.addressSnapshot.pincode,
      billing_state: order.addressSnapshot.state,
      billing_country: "India",
      billing_email: "", // Could be fetched from user doc
      billing_phone: order.addressSnapshot.phone,
      shipping_is_billing: true,
      order_items: orderItems,
      payment_method: "Prepaid",
      sub_total: order.total,
      length: data.length || 10,
      breadth: data.breadth || 10,
      height: data.height || 10,
      weight: data.weight || 0.5,
    };

    try {
      const response = await fetch(
        "https://apiv2.shiprocket.in/v1/external/orders/create/adhoc",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(shiprocketPayload),
        }
      );

      const responseData = (await response.json()) as any;

      if (!response.ok) {
        functions.logger.error("Shiprocket order creation failed", {
          status: response.status,
          body: responseData,
        });
        throw new functions.https.HttpsError(
          "internal",
          `Shiprocket error: ${responseData.message || "Unknown error"}`
        );
      }

      // Update our order with Shiprocket IDs
      await orderRef.update({
        shiprocketOrderId: responseData.order_id?.toString(),
        shiprocketShipmentId: responseData.shipment_id?.toString(),
        orderStatus: "processing",
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      functions.logger.info(
        `Shiprocket order created: ${responseData.order_id} for order ${order.id}`
      );

      return {
        success: true,
        shiprocketOrderId: responseData.order_id,
        shiprocketShipmentId: responseData.shipment_id,
      };
    } catch (error: any) {
      if (error instanceof functions.https.HttpsError) throw error;
      functions.logger.error("Shiprocket error", { error: error.message });
      throw new functions.https.HttpsError(
        "internal",
        "Failed to create shipment."
      );
    }
  });

// ─────────────────────────────────────────────
// ASSIGN AWB + REQUEST PICKUP (Admin only)
// ─────────────────────────────────────────────
export const assignAwbAndPickup = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);

    validateRequired(data, ["orderId"]);

    const orderRef = db.collection("orders").doc(data.orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      throw new functions.https.HttpsError("not-found", "Order not found.");
    }

    const order = orderDoc.data()!;

    if (!order.shiprocketShipmentId) {
      throw new functions.https.HttpsError(
        "failed-precondition",
        "Create shipment first."
      );
    }

    const token = await getShiprocketToken();

    // Step 1: Assign AWB
    const awbResponse = await fetch(
      "https://apiv2.shiprocket.in/v1/external/courier/assign/awb",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shipment_id: order.shiprocketShipmentId,
          courier_id: data.courierId || "", // Empty = auto-select
        }),
      }
    );

    const awbData = (await awbResponse.json()) as any;

    if (!awbResponse.ok) {
      throw new functions.https.HttpsError(
        "internal",
        `AWB assignment failed: ${awbData.message || "Unknown error"}`
      );
    }

    const awbCode =
      awbData.response?.data?.awb_code || awbData.awb_code || "";

    // Step 2: Request pickup
    const pickupResponse = await fetch(
      "https://apiv2.shiprocket.in/v1/external/courier/generate/pickup",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shipment_id: [order.shiprocketShipmentId],
        }),
      }
    );

    const pickupData = (await pickupResponse.json()) as any;

    // Update order
    await orderRef.update({
      awbCode,
      orderStatus: "shipped",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    functions.logger.info(
      `AWB assigned: ${awbCode} for order ${order.id}`
    );

    return {
      success: true,
      awbCode,
      pickupStatus: pickupData.pickup_status || "requested",
    };
  });

// ─────────────────────────────────────────────
// FETCH SHIPPING LABEL (Admin only)
// ─────────────────────────────────────────────
export const fetchShippingLabel = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    await requireAdmin(context);

    validateRequired(data, ["orderId"]);

    const orderDoc = await db
      .collection("orders")
      .doc(data.orderId)
      .get();

    if (!orderDoc.exists) {
      throw new functions.https.HttpsError("not-found", "Order not found.");
    }

    const order = orderDoc.data()!;

    if (!order.shiprocketShipmentId) {
      throw new functions.https.HttpsError(
        "failed-precondition",
        "No shipment found for this order."
      );
    }

    const token = await getShiprocketToken();

    const response = await fetch(
      "https://apiv2.shiprocket.in/v1/external/courier/generate/label",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shipment_id: [order.shiprocketShipmentId],
        }),
      }
    );

    const responseData = (await response.json()) as any;

    if (!response.ok) {
      throw new functions.https.HttpsError(
        "internal",
        `Label generation failed: ${responseData.message || "Unknown error"}`
      );
    }

    return {
      success: true,
      labelUrl: responseData.label_url || responseData.label,
    };
  });

// ─────────────────────────────────────────────
// TRACK SHIPMENT (Authenticated user)
// ─────────────────────────────────────────────
export const trackShipment = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    requireAuth(context);

    validateRequired(data, ["orderId"]);

    const orderDoc = await db
      .collection("orders")
      .doc(data.orderId)
      .get();

    if (!orderDoc.exists) {
      throw new functions.https.HttpsError("not-found", "Order not found.");
    }

    const order = orderDoc.data()!;

    if (!order.awbCode) {
      return {
        success: true,
        tracking: null,
        message: "Shipment not yet dispatched.",
      };
    }

    const token = await getShiprocketToken();

    const response = await fetch(
      `https://apiv2.shiprocket.in/v1/external/courier/track/awb/${order.awbCode}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const trackingData = (await response.json()) as any;

    return {
      success: true,
      tracking: trackingData.tracking_data || trackingData,
      awbCode: order.awbCode,
    };
  });

// ─────────────────────────────────────────────
// SHIPROCKET WEBHOOK (HTTP endpoint)
// Updates order status based on shipment events
// ─────────────────────────────────────────────
export const shiprocketWebhook = functions
  .region("asia-south1")
  .https.onRequest(async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).send("Method not allowed");
      return;
    }

    try {
      const payload = req.body;
      const orderId = payload.order_id;
      const currentStatus = payload.current_status;

      functions.logger.info("Shiprocket webhook received", {
        orderId,
        status: currentStatus,
      });

      if (!orderId) {
        res.status(400).send("Missing order_id");
        return;
      }

      // Find order by shiprocketOrderId
      const orderSnapshot = await db
        .collection("orders")
        .where("shiprocketOrderId", "==", orderId.toString())
        .limit(1)
        .get();

      if (orderSnapshot.empty) {
        functions.logger.warn(
          `No order found for Shiprocket order: ${orderId}`
        );
        res.status(200).json({ received: true });
        return;
      }

      const orderDoc = orderSnapshot.docs[0];

      // Map Shiprocket status to our order status
      let newStatus: string | null = null;
      const statusLower = (currentStatus || "").toLowerCase();

      if (statusLower.includes("delivered")) {
        newStatus = "delivered";
      } else if (
        statusLower.includes("shipped") ||
        statusLower.includes("in transit") ||
        statusLower.includes("picked up")
      ) {
        newStatus = "shipped";
      } else if (statusLower.includes("rto") || statusLower.includes("return")) {
        newStatus = "returned";
      }

      if (newStatus) {
        await orderDoc.ref.update({
          orderStatus: newStatus,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        functions.logger.info(
          `Order ${orderDoc.id} status updated to ${newStatus} via Shiprocket webhook`
        );
      }

      res.status(200).json({ received: true });
    } catch (error: any) {
      functions.logger.error("Shiprocket webhook error", {
        error: error.message,
      });
      res.status(500).send("Internal error");
    }
  });
