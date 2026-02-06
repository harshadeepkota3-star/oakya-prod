// ═══════════════════════════════════════════════════════════════════════════
// BANNER MODEL
// ═══════════════════════════════════════════════════════════════════════════

import mongoose, { Schema } from 'mongoose';

const BannerSchema = new Schema({
    imageUrl: { type: String, required: true },
    link: { type: String, default: "" },
    placement: {
        type: String,
        required: true,
        enum: ["hero", "shop-hero", "scrolling", "middle-offer", "footer-above"]
    },
    text: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Banner', BannerSchema);
