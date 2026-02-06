// ═══════════════════════════════════════════════════════════════════════════
// PRODUCT MODEL
// ═══════════════════════════════════════════════════════════════════════════

import mongoose, { Schema, Document } from 'mongoose';

const VariantSchema = new Schema({
    size: { type: String, required: true },
    color: { type: String, required: true },
    stock: { type: Number, default: 0 },
    sku: { type: String }
});

const ProductSchema = new Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    categoryId: { type: String, required: true },
    images: [String],
    originalPrice: { type: Number, required: true },
    discountedPrice: { type: Number },
    isActive: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    shareSlug: { type: String, unique: true },
    variants: [VariantSchema],
}, { timestamps: true });

export default mongoose.model('Product', ProductSchema);
