// ═══════════════════════════════════════════════════════════════════════════
// AUTHENTICATION ROUTES - Standalone JWT Version
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from "express";
import User from "../models/User";
import { verifyToken, requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/register - Create new account
// ─────────────────────────────────────────────────────────────────────────────
router.post("/register", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            throw ApiError.badRequest("Name, email and password are required.");
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw ApiError.conflict("Email is already registered.");
        }

        const user = await User.create({
            name,
            email,
            password,
            role: "customer" // Default role
        });

        const token = user.generateAuthToken();

        res.status(201).json({
            success: true,
            data: {
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            }
        });
    } catch (error) {
        next(error);
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/login - Traditional Email/Password Login
// ─────────────────────────────────────────────────────────────────────────────
router.post("/login", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            throw ApiError.badRequest("Email and password are required.");
        }

        const user = await User.findOne({ email }).select("+password");
        if (!user || !(await user.comparePassword(password))) {
            throw ApiError.unauthorized("Invalid email or password.");
        }

        const token = user.generateAuthToken();

        res.json({
            success: true,
            data: {
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            }
        });
    } catch (error) {
        next(error);
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /auth/me - Get current user profile
// ─────────────────────────────────────────────────────────────────────────────
router.get("/me", verifyToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const user = await User.findById(req.user!.id);
        if (!user) {
            throw ApiError.notFound("User not found.");
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
});

export default router;
