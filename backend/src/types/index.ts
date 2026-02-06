// ═══════════════════════════════════════════════════════════════════════════
// OAKYA BACKEND TYPE DEFINITIONS
// ═══════════════════════════════════════════════════════════════════════════

export interface User {
    id: string;
    email: string;
    role: "admin" | "user";
    createdAt: FirebaseFirestore.Timestamp;
}

export interface Address {
    id: string;
    userId: string;
    name: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    image?: string;
    isActive: boolean;
    createdAt: FirebaseFirestore.Timestamp;
}

export interface Product {
    id: string;
    name: string;
    description: string;
    categoryId: string;
    images: string[];
    originalPrice: number;
    discountedPrice: number;
    isActive: boolean;
    featured: boolean;
    shareSlug: string;
    createdAt: FirebaseFirestore.Timestamp;
    updatedAt: FirebaseFirestore.Timestamp;
}

export interface ProductVariant {
    id: string;
    productId: string;
    size: string;
    color: string;
    stock: number;
    sku?: string;
}

export interface Review {
    id: string;
    productId: string;
    userId: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: FirebaseFirestore.Timestamp;
}

export interface Coupon {
    id: string;
    code: string;
    type: "percentage" | "flat";
    value: number;
    minOrderValue: number;
    isActive: boolean;
    expiryDate: FirebaseFirestore.Timestamp;
    createdAt: FirebaseFirestore.Timestamp;
}

export interface OrderItem {
    productId: string;
    variantId: string;
    name: string;
    image: string;
    size: string;
    color: string;
    quantity: number;
    price: number; // unit price at time of order
}

export interface AddressSnapshot {
    name: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
}

export type PaymentStatus =
    | "pending"
    | "created"
    | "paid"
    | "failed"
    | "refunded";

export type OrderStatus =
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "returned";

export interface Order {
    id: string;
    userId: string;
    items: OrderItem[];
    addressSnapshot: AddressSnapshot;
    subtotal: number;
    discount: number;
    tax: number;
    shipping: number;
    total: number;
    couponCode?: string;
    paymentStatus: PaymentStatus;
    paymentId?: string;
    paymentOrderId?: string;
    orderStatus: OrderStatus;
    shiprocketOrderId?: string;
    shiprocketShipmentId?: string;
    awbCode?: string;
    createdAt: FirebaseFirestore.Timestamp;
    updatedAt: FirebaseFirestore.Timestamp;
}

export interface Banner {
    id: string;
    imageUrl: string;
    link?: string;
    placement: "hero" | "shop-hero" | "scrolling" | "middle-offer" | "footer-above";
    text?: string;
    isActive: boolean;
    createdAt: FirebaseFirestore.Timestamp;
}

export interface ShippingConfig {
    baseCharge: number;
    perKgCharge: number;
    freeShippingAbove?: number;
    isActive: boolean;
}

export interface TaxConfig {
    name: string;
    type: "percentage" | "flat";
    value: number;
    isActive: boolean;
}

export interface PaymentConfig {
    razorpayApiKey: string;
    razorpayApiSecret: string;
    isActive: boolean;
}

export interface ShiprocketConfig {
    email: string;
    password: string;
    pickupPincode: string;
    pickupLocation: string;
    isActive: boolean;
}

export interface BrandingConfig {
    storeName: string;
    supportEmail: string;
    logoUrl?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// API REQUEST/RESPONSE TYPES
// ─────────────────────────────────────────────────────────────────────────────

export interface CreateOrderRequest {
    items: Array<{
        productId: string;
        variantId: string;
        quantity: number;
    }>;
    addressId: string;
    couponCode?: string;
}

export interface CreatePaymentRequest {
    orderId: string;
}

export interface VerifyPaymentRequest {
    orderId: string;
    paymentId: string;
    signature: string;
}

export interface CreateShipmentRequest {
    orderId: string;
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
    };
}
