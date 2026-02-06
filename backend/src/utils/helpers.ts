// ═══════════════════════════════════════════════════════════════════════════
// UTILITY HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

import { getFirestore } from "../config/firebase";
import { ApiError } from "../middleware/errorHandler";
import slugify from "slugify";
import * as crypto from "crypto";

// ─────────────────────────────────────────────────────────────────────────────
// SLUG GENERATION (unique, collision-resistant)
// ─────────────────────────────────────────────────────────────────────────────
export async function generateUniqueSlug(name: string): Promise<string> {
    const db = getFirestore();
    const base = slugify(name, { lower: true, strict: true });
    let slug = base;
    let attempt = 0;

    while (attempt < 10) {
        const existing = await db
            .collection("products")
            .where("shareSlug", "==", slug)
            .limit(1)
            .get();

        if (existing.empty) return slug;

        // Append short random suffix
        const suffix = crypto.randomBytes(3).toString("hex");
        slug = `${base}-${suffix}`;
        attempt++;
    }

    // Fallback: timestamp-based
    return `${base}-${Date.now()}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// INPUT VALIDATION
// ─────────────────────────────────────────────────────────────────────────────
export function validateRequired(
    data: Record<string, any>,
    fields: string[]
): void {
    const missing = fields.filter(
        (f) => data[f] === undefined || data[f] === null || data[f] === ""
    );
    if (missing.length > 0) {
        throw ApiError.badRequest(`Missing required fields: ${missing.join(", ")}`);
    }
}

export function validatePositiveNumber(value: any, fieldName: string): number {
    const num = Number(value);
    if (isNaN(num) || num < 0) {
        throw ApiError.badRequest(
            `${fieldName} must be a non-negative number. Got: ${value}`
        );
    }
    return num;
}

export function validatePincode(pincode: string): void {
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
        throw ApiError.badRequest(`Invalid Indian pincode: ${pincode}`);
    }
}

export function validatePhone(phone: string): void {
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
        throw ApiError.badRequest(`Invalid Indian phone number: ${phone}`);
    }
}

export function validateEmail(email: string): void {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw ApiError.badRequest(`Invalid email: ${email}`);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// PRICE CALCULATIONS
// ─────────────────────────────────────────────────────────────────────────────
export function roundToTwo(num: number): number {
    return Math.round(num * 100) / 100;
}

export function calculateTax(
    subtotal: number,
    taxConfig: { type: string; value: number; isActive: boolean }
): number {
    if (!taxConfig.isActive) return 0;
    if (taxConfig.type === "percentage") {
        return roundToTwo((subtotal * taxConfig.value) / 100);
    }
    return taxConfig.value;
}

export function calculateShipping(
    subtotal: number,
    shippingConfig: {
        baseCharge: number;
        freeShippingAbove?: number;
        isActive: boolean;
    }
): number {
    if (!shippingConfig.isActive) return 0;
    if (
        shippingConfig.freeShippingAbove &&
        subtotal >= shippingConfig.freeShippingAbove
    ) {
        return 0;
    }
    return shippingConfig.baseCharge;
}

export function calculateDiscount(
    subtotal: number,
    coupon: {
        type: string;
        value: number;
        minOrderValue: number;
    } | null
): number {
    if (!coupon) return 0;
    if (subtotal < coupon.minOrderValue) return 0;

    if (coupon.type === "percentage") {
        return roundToTwo((subtotal * coupon.value) / 100);
    }
    return Math.min(coupon.value, subtotal); // Flat discount can't exceed subtotal
}
