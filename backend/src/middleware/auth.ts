// ═══════════════════════════════════════════════════════════════════════════
// AUTH MIDDLEWARE - Local JWT Version
// ═══════════════════════════════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError } from './errorHandler';
import User from '../models/User';

export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        role: string;
        email: string;
    };
}

export const verifyToken = async (
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.startsWith('Bearer ')
            ? authHeader.split(' ')[1]
            : null;

        if (!token) {
            throw ApiError.unauthorized('Access denied. No token provided.');
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'fallback_secret_change_me'
        ) as any;

        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            throw ApiError.unauthorized('User no longer exists.');
        }

        req.user = {
            id: user._id.toString(),
            role: user.role,
            email: user.email
        };

        next();
    } catch (error: any) {
        if (error.name === 'TokenExpiredError') {
            next(ApiError.unauthorized('Token expired.'));
        } else {
            next(ApiError.unauthorized('Invalid token.'));
        }
    }
};

export const requireAuth = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
        throw ApiError.unauthorized('Authentication required.');
    }
    next();
};

export const requireAdmin = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== 'admin') {
        throw ApiError.forbidden('Admin privileges required.');
    }
    next();
};
