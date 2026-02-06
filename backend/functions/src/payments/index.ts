import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as crypto from "crypto";
import fetch from "node-fetch";
import { requireAuth } from "../middleware/auth";
import { validateRequired } from "../utils/helpers";

const db = admin.firestore();

// ─────────────────────────────────────────────
// HELPER: Get Oakya credentials from config
// ─────────────────────────────────────────────
async function getOakyaConfig(): Promise<{
  apiKey: string;
  apiSecret: string;
}> {
  const configDoc = await db.collection("config").doc("payment").get();
  if (!configDoc.exists || !configDoc.data()?.isActive) {
    throw new functions.https.HttpsError(
      "failed-precondition",
      "Payment gateway is not configured."
    );
  }
  const config = configDoc.data()!;
  return {
    apiKey: config.oakyaApiKey,
    apiSecret: config.oakyaApiSecret,
  };
}

// ─────────────────────────────────────────────
// CREATE PAYMENT ORDER (Authenticated user)
//
// Creates an Oakya payment order tied to our internal order.
// Frontend uses the returned orderId to invoke Oakya checkout.
// ─────────────────────────────────────────────
export const createPaymentOrder = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    const uid = requireAuth(context);

    validateRequired(data, ["orderId"]);

    // Fetch order
    const orderRef = db.collection("orders").doc(data.orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      throw new functions.https.HttpsError("not-found", "Order not found.");
    }

    const order = orderDoc.data()!;

    // Verify ownership
    if (order.userId !== uid) {
      throw new functions.https.HttpsError(
        "permission-denied",
        "This is not your order."
      );
    }

    // Verify order is payable
    if (order.paymentStatus !== "pending") {
      throw new functions.https.HttpsError(
        "failed-precondition",
        `Order payment status is ${order.paymentStatus}. Cannot create payment.`
      );
    }

    if (order.orderStatus === "cancelled") {
      throw new functions.https.HttpsError(
        "failed-precondition",
        "Cannot pay for a cancelled order."
      );
    }

    // Get Oakya credentials
    const oakya = await getOakyaConfig();

    // Amount in paisa (Oakya/Razorpay standard)
    const amountInPaisa = Math.round(order.total * 100);

    // Create Oakya order via API
    // Using standard Razorpay-compatible API pattern
    const authHeader = Buffer.from(
      `${oakya.apiKey}:${oakya.apiSecret}`
    ).toString("base64");

    try {
      const response = await fetch("https://api.oakya.in/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          amount: amountInPaisa,
          currency: "INR",
          receipt: order.id,
          notes: {
            orderId: order.id,
            userId: uid,
          },
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        functions.logger.error("Oakya order creation failed", {
          status: response.status,
          body: errBody,
        });
        throw new functions.https.HttpsError(
          "internal",
          "Payment gateway error. Please try again."
        );
      }

      const paymentOrder = (await response.json()) as any;

      // Store the Oakya order ID on our order
      await orderRef.update({
        paymentOrderId: paymentOrder.id,
        paymentStatus: "created",
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      functions.logger.info(
        `Payment order created: ${paymentOrder.id} for order ${order.id}`
      );

      return {
        success: true,
        paymentOrderId: paymentOrder.id,
        amount: amountInPaisa,
        currency: "INR",
        keyId: oakya.apiKey, // Frontend needs this to invoke checkout
      };
    } catch (error: any) {
      if (error instanceof functions.https.HttpsError) throw error;
      functions.logger.error("Payment order creation error", {
        error: error.message,
      });
      throw new functions.https.HttpsError(
        "internal",
        "Failed to create payment order."
      );
    }
  });

// ─────────────────────────────────────────────
// VERIFY PAYMENT (Authenticated user)
//
// Called after Oakya checkout completes on frontend.
// Verifies signature to prevent tampering.
// Updates order to paid + confirmed.
// Orders become immutable after this point.
// ─────────────────────────────────────────────
export const verifyPayment = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    const uid = requireAuth(context);

    validateRequired(data, ["orderId", "paymentId", "signature"]);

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

    if (order.paymentStatus === "paid") {
      // Idempotent: already paid
      return { success: true, alreadyPaid: true };
    }

    if (!order.paymentOrderId) {
      throw new functions.https.HttpsError(
        "failed-precondition",
        "No payment order found. Create payment first."
      );
    }

    // Get Oakya secret for signature verification
    const oakya = await getOakyaConfig();

    // ── SIGNATURE VERIFICATION ──
    // Standard HMAC-SHA256: order_id|payment_id signed with secret
    const expectedSignature = crypto
      .createHmac("sha256", oakya.apiSecret)
      .update(`${order.paymentOrderId}|${data.paymentId}`)
      .digest("hex");

    if (expectedSignature !== data.signature) {
      functions.logger.error("Payment signature mismatch", {
        orderId: data.orderId,
        expected: expectedSignature,
        received: data.signature,
      });

      // Mark as failed
      await orderRef.update({
        paymentStatus: "failed",
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      throw new functions.https.HttpsError(
        "permission-denied",
        "Payment verification failed. Signature mismatch."
      );
    }

    // ── PAYMENT VERIFIED: Update order ──
    await orderRef.update({
      paymentStatus: "paid",
      paymentId: data.paymentId,
      orderStatus: "confirmed",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    functions.logger.info(
      `Payment verified for order ${data.orderId}. Payment ID: ${data.paymentId}`
    );

    return { success: true, orderStatus: "confirmed" };
  });

// ─────────────────────────────────────────────
// PAYMENT WEBHOOK (HTTP endpoint for Oakya callbacks)
//
// Oakya server-to-server notification for payment events.
// Verifies webhook signature before processing.
// ─────────────────────────────────────────────
export const paymentWebhook = functions
  .region("asia-south1")
  .https.onRequest(async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).send("Method not allowed");
      return;
    }

    try {
      const webhookSignature = req.headers["x-oakya-signature"] as string;
      const webhookBody = JSON.stringify(req.body);

      // Fetch secret
      const configDoc = await db.collection("config").doc("payment").get();
      if (!configDoc.exists) {
        res.status(500).send("Payment config not found");
        return;
      }
      const webhookSecret =
        configDoc.data()?.oakyaWebhookSecret ||
        configDoc.data()?.oakyaApiSecret;

      // Verify webhook signature
      const expectedSig = crypto
        .createHmac("sha256", webhookSecret)
        .update(webhookBody)
        .digest("hex");

      if (expectedSig !== webhookSignature) {
        functions.logger.error("Webhook signature mismatch");
        res.status(401).send("Invalid signature");
        return;
      }

      const event = req.body;
      const eventType = event.event;

      functions.logger.info(`Webhook received: ${eventType}`, {
        paymentId: event.payload?.payment?.entity?.id,
      });

      switch (eventType) {
        case "payment.captured": {
          const payment = event.payload.payment.entity;
          const orderId = payment.notes?.orderId;

          if (orderId) {
            await db
              .collection("orders")
              .doc(orderId)
              .update({
                paymentStatus: "paid",
                paymentId: payment.id,
                orderStatus: "confirmed",
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
              });
            functions.logger.info(`Webhook: Order ${orderId} marked paid`);
          }
          break;
        }

        case "payment.failed": {
          const payment = event.payload.payment.entity;
          const orderId = payment.notes?.orderId;

          if (orderId) {
            const orderDoc = await db
              .collection("orders")
              .doc(orderId)
              .get();
            if (orderDoc.exists && orderDoc.data()?.paymentStatus !== "paid") {
              await db
                .collection("orders")
                .doc(orderId)
                .update({
                  paymentStatus: "failed",
                  updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                });
              functions.logger.info(`Webhook: Order ${orderId} payment failed`);
            }
          }
          break;
        }

        case "refund.processed": {
          const refund = event.payload.refund.entity;
          const orderId = refund.notes?.orderId;

          if (orderId) {
            await db
              .collection("orders")
              .doc(orderId)
              .update({
                paymentStatus: "refunded",
                orderStatus: "cancelled",
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
              });
            functions.logger.info(`Webhook: Order ${orderId} refunded`);
          }
          break;
        }

        default:
          functions.logger.info(`Unhandled webhook event: ${eventType}`);
      }

      res.status(200).json({ received: true });
    } catch (error: any) {
      functions.logger.error("Webhook processing error", {
        error: error.message,
      });
      res.status(500).send("Internal error");
    }
  });
