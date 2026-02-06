// ═══════════════════════════════════════════════════════════════════════════
// SETTING MODEL (Config)
// ═══════════════════════════════════════════════════════════════════════════

import mongoose, { Schema } from 'mongoose';

const SettingSchema = new Schema({
    key: { type: String, required: true, unique: true }, // e.g., 'shipping', 'tax', 'branding'
    value: { type: Schema.Types.Mixed, required: true },
}, { timestamps: true });

export default mongoose.model('Setting', SettingSchema);
