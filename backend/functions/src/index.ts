import * as admin from "firebase-admin";

// ─────────────────────────────────────────────
// INITIALIZE FIREBASE ADMIN
// ─────────────────────────────────────────────
admin.initializeApp();

// ─────────────────────────────────────────────
// AUTH FUNCTIONS
// ─────────────────────────────────────────────
export { onUserCreated, setAdmin, transferAdmin } from "./auth";

// ─────────────────────────────────────────────
// PRODUCT FUNCTIONS
// ─────────────────────────────────────────────
export {
  createProduct,
  updateProduct,
  updateVariantStock,
  getProductBySlug,
} from "./products";

// ─────────────────────────────────────────────
// ORDER FUNCTIONS
// ─────────────────────────────────────────────
export { createOrder, updateOrderStatus, cancelOrder } from "./orders";

// ─────────────────────────────────────────────
// PAYMENT FUNCTIONS
// ─────────────────────────────────────────────
export {
  createPaymentOrder,
  verifyPayment,
  paymentWebhook,
} from "./payments";

// ─────────────────────────────────────────────
// SHIPPING FUNCTIONS
// ─────────────────────────────────────────────
export {
  createShipment,
  assignAwbAndPickup,
  fetchShippingLabel,
  trackShipment,
  shiprocketWebhook,
} from "./shipping";

// ─────────────────────────────────────────────
// ADMIN FUNCTIONS
// ─────────────────────────────────────────────
export {
  createCategory,
  updateCategory,
  deleteCategory,
  createBanner,
  updateBanner,
  deleteBanner,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  updateConfig,
  getDashboardStats,
} from "./admin";
