// ═══════════════════════════════════════════════════════════════════════════
// USER MODEL - Local Auth Version
// ═══════════════════════════════════════════════════════════════════════════

import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
    role: 'customer' | 'admin';
    phone?: string;
    addresses: any[];
    comparePassword: (password: string) => Promise<boolean>;
    generateAuthToken: () => string;
}

const UserSchema = new Schema<IUser>({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, minlength: 6, select: false }, // Store hashed, don't return by default
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    phone: { type: String, trim: true },
    addresses: [{
        street: String,
        city: String,
        state: String,
        zip: String,
        isDefault: { type: Boolean, default: false }
    }],
}, { timestamps: true });

// Hash password before saving
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password') || !this.password) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare password method
UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
    if (!this.password) return false;
    return await bcrypt.compare(password, this.password);
};

// Generate JWT token
UserSchema.methods.generateAuthToken = function (): string {
    return jwt.sign(
        { id: this._id, role: this.role },
        process.env.JWT_SECRET || 'fallback_secret_change_me',
        { expiresIn: '30d' }
    );
};

export default mongoose.model<IUser>('User', UserSchema);
