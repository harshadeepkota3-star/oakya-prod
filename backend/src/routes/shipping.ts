// ═══════════════════════════════════════════════════════════════════════════
// SHIPPING ROUTES (Shiprocket Integration)
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Response } from "express";
import * as admin from "firebase-admin";
import fetch from "node-fetch";
import { getFirestore } from "../config/firebase";
import { verifyToken, requireAuth, requireAdmin, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { validateRequired } from "../utils/helpers";

const router = Router();
const db = getFirestore();

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Authenticate with Shiprocket
// ─────────────────────────────────────────────────────────────────────────────
async function getShiprocketToken(): Promise<string> {
    const configDoc = await db.collection("config").doc("shiprocket").get();
    if (!configDoc.exists || !configDoc.data()?.isActive) {
        throw ApiError.preconditionFailed("Shiprocket is not configured.");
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
        console.error("Shiprocket auth failed", { status: response.status });
        throw ApiError.internal("Shiprocket authentication failed.");
    }

    const data = (await response.json()) as any;
    return data.token;
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Get Shiprocket config
// ─────────────────────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────────────────────
// POST /shipping/create-shipment - Create Shiprocket Order (Admin only)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/create-shipment",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const data = req.body;

            validateRequired(data, ["orderId"]);

            const orderRef = db.collection("orders").doc(data.orderId);
            const orderDoc = await orderRef.get();

            if (!orderDoc.exists) {
                throw ApiError.notFound("Order not found.");
            }

            const order = orderDoc.data()!;

            // Guard: only ship paid orders
            if (order.paymentStatus !== "paid") {
                throw ApiError.preconditionFailed(
                    `Cannot ship order with payment status: ${order.paymentStatus}`
                );
            }

            // Guard: don't re-ship
            if (order.shiprocketOrderId) {
                throw ApiError.conflict("Shipment already created for this order.");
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
                billing_email: "",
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
                console.error("Shiprocket order creation failed", {
                    status: response.status,
                    body: responseData,
                });
                throw ApiError.internal(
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

            console.log(
                `Shiprocket order created: ${responseData.order_id} for order ${order.id}`
            );

            res.json({
                success: true,
                data: {
                    shiprocketOrderId: responseData.order_id,
                    shiprocketShipmentId: responseData.shipment_id,
                },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Shiprocket error:", error);
            throw ApiError.internal("Failed to create shipment.");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /shipping/assign-awb - Assign AWB + Request Pickup (Admin only)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/assign-awb",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const data = req.body;

            validateRequired(data, ["orderId"]);

            const orderRef = db.collection("orders").doc(data.orderId);
            const orderDoc = await orderRef.get();

            if (!orderDoc.exists) {
                throw ApiError.notFound("Order not found.");
            }

            const order = orderDoc.data()!;

            if (!order.shiprocketShipmentId) {
                throw ApiError.preconditionFailed("Create shipment first.");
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
                        courier_id: data.courierId || "",
                    }),
                }
            );

            const awbData = (await awbResponse.json()) as any;

            if (!awbResponse.ok) {
                throw ApiError.internal(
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

            console.log(`AWB assigned: ${awbCode} for order ${order.id}`);

            res.json({
                success: true,
                data: {
                    awbCode,
                    pickupStatus: pickupData.pickup_status || "requested",
                },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Assign AWB error:", error);
            throw ApiError.internal("Failed to assign AWB.");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /shipping/fetch-label - Fetch Shipping Label (Admin only)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/fetch-label",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const data = req.body;

            validateRequired(data, ["orderId"]);

            const orderDoc = await db.collection("orders").doc(data.orderId).get();

            if (!orderDoc.exists) {
                throw ApiError.notFound("Order not found.");
            }

            const order = orderDoc.data()!;

            if (!order.shiprocketShipmentId) {
                throw ApiError.preconditionFailed("No shipment found for this order.");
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
                throw ApiError.internal(
                    `Label generation failed: ${responseData.message || "Unknown error"}`
                );
            }

            res.json({
                success: true,
                data: {
                    labelUrl: responseData.label_url || responseData.label,
                },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Fetch label error:", error);
            throw ApiError.internal("Failed to fetch label.");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /shipping/track - Track Shipment (Authenticated user)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/track",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const data = req.body;

            validateRequired(data, ["orderId"]);

            const orderDoc = await db.collection("orders").doc(data.orderId).get();

            if (!orderDoc.exists) {
                throw ApiError.notFound("Order not found.");
            }

            const order = orderDoc.data()!;

            if (!order.awbCode) {
                res.json({
                    success: true,
                    data: {
                        tracking: null,
                        message: "Shipment not yet dispatched.",
                    },
                });
                return;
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

            res.json({
                success: true,
                data: {
                    tracking: trackingData.tracking_data || trackingData,
                    awbCode: order.awbCode,
                },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Track shipment error:", error);
            throw ApiError.internal("Failed to track shipment.");
        }
    }
);

export default router;
