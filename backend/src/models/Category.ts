// ═══════════════════════════════════════════════════════════════════════════
// CATEGORY MODEL
// ═══════════════════════════════════════════════════════════════════════════

import mongoose, { Schema } from 'mongoose';

const CategorySchema = new Schema({
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    image: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Category', CategorySchema);
