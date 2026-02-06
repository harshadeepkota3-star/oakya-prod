// ═══════════════════════════════════════════════════════════════════════════
// COUPON MODEL
// ═══════════════════════════════════════════════════════════════════════════

import mongoose, { Schema } from 'mongoose';

const CouponSchema = new Schema({
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, required: true, enum: ["percentage", "flat"] },
    value: { type: Number, required: true },
    minOrderValue: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    expiryDate: { type: Date },
}, { timestamps: true });

export default mongoose.model('Coupon', CouponSchema);
