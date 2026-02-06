// ═══════════════════════════════════════════════════════════════════════════
// AUTHENTICATION MIDDLEWARE
// Verifies Firebase ID tokens for protected routes
// ═══════════════════════════════════════════════════════════════════════════

import { Request, Response, NextFunction } from "express";
import { getAuth, getFirestore } from "../config/firebase";

// Extend Express Request to include user info
export interface AuthenticatedRequest extends Request {
    user?: {
        uid: string;
        email?: string;
        role: "admin" | "user";
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// VERIFY FIREBASE ID TOKEN
// ─────────────────────────────────────────────────────────────────────────────
export async function verifyToken(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                error: {
                    code: "unauthenticated",
                    message: "No authentication token provided. Use 'Authorization: Bearer <token>' header.",
                },
            });
            return;
        }

        const idToken = authHeader.split("Bearer ")[1];

        // Verify the token with Firebase
        const decodedToken = await getAuth().verifyIdToken(idToken);

        // Fetch user role from Firestore
        const db = getFirestore();
        const userDoc = await db.collection("users").doc(decodedToken.uid).get();

        const role = userDoc.exists ? (userDoc.data()?.role || "user") : "user";

        req.user = {
            uid: decodedToken.uid,
            email: decodedToken.email,
            role: role as "admin" | "user",
        };

        next();
    } catch (error: any) {
        console.error("Token verification failed:", error.message);

        // Handle specific Firebase auth errors
        if (error.code === "auth/id-token-expired") {
            res.status(401).json({
                success: false,
                error: {
                    code: "token-expired",
                    message: "Authentication token has expired. Please sign in again.",
                },
            });
            return;
        }

        if (error.code === "auth/argument-error" || error.code === "auth/id-token-revoked") {
            res.status(401).json({
                success: false,
                error: {
                    code: "invalid-token",
                    message: "Invalid authentication token.",
                },
            });
            return;
        }

        res.status(401).json({
            success: false,
            error: {
                code: "authentication-failed",
                message: "Authentication failed. Please sign in again.",
            },
        });
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// REQUIRE AUTHENTICATED USER
// ─────────────────────────────────────────────────────────────────────────────
export function requireAuth(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): void {
    if (!req.user) {
        res.status(401).json({
            success: false,
            error: {
                code: "unauthenticated",
                message: "You must be logged in to access this resource.",
            },
        });
        return;
    }
    next();
}

// ─────────────────────────────────────────────────────────────────────────────
// REQUIRE ADMIN ROLE
// ─────────────────────────────────────────────────────────────────────────────
export function requireAdmin(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): void {
    if (!req.user) {
        res.status(401).json({
            success: false,
            error: {
                code: "unauthenticated",
                message: "You must be logged in.",
            },
        });
        return;
    }

    if (req.user.role !== "admin") {
        res.status(403).json({
            success: false,
            error: {
                code: "permission-denied",
                message: "Admin access required.",
            },
        });
        return;
    }

    next();
}

// ─────────────────────────────────────────────────────────────────────────────
// OPTIONAL AUTH (for public endpoints that can optionally use auth)
// ─────────────────────────────────────────────────────────────────────────────
export async function optionalAuth(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        // No token provided, continue without auth
        next();
        return;
    }

    // If token is provided, verify it
    await verifyToken(req, res, next);
}
