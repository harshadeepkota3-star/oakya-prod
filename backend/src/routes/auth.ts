// ═══════════════════════════════════════════════════════════════════════════
// AUTHENTICATION ROUTES
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Response } from "express";
import * as admin from "firebase-admin";
import { getFirestore, getAuth } from "../config/firebase";
import { verifyToken, requireAuth, requireAdmin, AuthenticatedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/register-user - Create user document after Firebase Auth signup
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/register-user",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const db = getFirestore();
            const uid = req.user!.uid;
            const email = req.user!.email || "";

            // Check if user document already exists
            const existingUser = await db.collection("users").doc(uid).get();
            if (existingUser.exists) {
                res.json({
                    success: true,
                    data: {
                        message: "User already registered",
                        userId: uid,
                    },
                });
                return;
            }

            // Create user document
            await db.collection("users").doc(uid).set({
                id: uid,
                email: email,
                role: "user",
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            console.log(`User document created for ${uid}`);

            res.status(201).json({
                success: true,
                data: {
                    message: "User registered successfully",
                    userId: uid,
                },
            });
        } catch (error: any) {
            console.error("Register user error:", error);
            throw ApiError.internal("Failed to register user");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/set-admin - Set the first admin (one-time setup)
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/set-admin",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const db = getFirestore();
            const uid = req.user!.uid;

            // Check if ANY admin already exists
            const existingAdmin = await db
                .collection("admin_registry")
                .doc("singleton")
                .get();

            if (existingAdmin.exists) {
                throw ApiError.conflict(
                    "An admin already exists for this store. Only one admin is allowed per store."
                );
            }

            // Atomic: set admin registry + update user role in transaction
            await db.runTransaction(async (txn: FirebaseFirestore.Transaction) => {
                // Double-check inside transaction
                const registryRef = db.collection("admin_registry").doc("singleton");
                const registryDoc = await txn.get(registryRef);

                if (registryDoc.exists) {
                    throw ApiError.conflict("Admin already registered (race condition prevented).");
                }

                // Set the singleton registry
                txn.set(registryRef, {
                    adminUid: uid,
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                });

                // Update user role
                txn.update(db.collection("users").doc(uid), {
                    role: "admin",
                });
            });

            // Set custom claim for Firebase Auth
            await getAuth().setCustomUserClaims(uid, { admin: true });

            console.log(`Admin set: ${uid}`);

            res.json({
                success: true,
                data: {
                    message: "You are now the store admin.",
                },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Set admin error:", error);
            throw ApiError.internal("Failed to set admin");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/transfer-admin - Transfer admin role to another user
// ─────────────────────────────────────────────────────────────────────────────
router.post(
    "/transfer-admin",
    verifyToken,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const db = getFirestore();
            const currentAdminUid = req.user!.uid;
            const { newAdminEmail } = req.body;

            if (!newAdminEmail) {
                throw ApiError.badRequest("New admin email is required.");
            }

            // Find the target user
            let targetUser: admin.auth.UserRecord;
            try {
                targetUser = await getAuth().getUserByEmail(newAdminEmail);
            } catch {
                throw ApiError.notFound(`No user found with email: ${newAdminEmail}`);
            }

            const newAdminUid = targetUser.uid;

            if (newAdminUid === currentAdminUid) {
                throw ApiError.badRequest("You are already the admin.");
            }

            // Atomic transfer
            await db.runTransaction(async (txn: FirebaseFirestore.Transaction) => {
                // Downgrade current admin
                txn.update(db.collection("users").doc(currentAdminUid), {
                    role: "user",
                });

                // Upgrade new admin
                txn.update(db.collection("users").doc(newAdminUid), {
                    role: "admin",
                });

                // Update registry
                txn.update(db.collection("admin_registry").doc("singleton"), {
                    adminUid: newAdminUid,
                    transferredFrom: currentAdminUid,
                    transferredAt: admin.firestore.FieldValue.serverTimestamp(),
                });
            });

            // Update custom claims
            await getAuth().setCustomUserClaims(currentAdminUid, { admin: false });
            await getAuth().setCustomUserClaims(newAdminUid, { admin: true });

            console.log(`Admin transferred from ${currentAdminUid} to ${newAdminUid}`);

            res.json({
                success: true,
                data: {
                    message: "Admin role transferred successfully",
                },
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            console.error("Transfer admin error:", error);
            throw ApiError.internal("Failed to transfer admin");
        }
    }
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /auth/me - Get current user info
// ─────────────────────────────────────────────────────────────────────────────
router.get(
    "/me",
    verifyToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const db = getFirestore();
            const uid = req.user!.uid;
            const userDoc = await db.collection("users").doc(uid).get();

            if (!userDoc.exists) {
                throw ApiError.notFound("User not found");
            }

            res.json({
                success: true,
                data: userDoc.data(),
            });
        } catch (error: any) {
            if (error instanceof ApiError) throw error;
            throw ApiError.internal("Failed to get user info");
        }
    }
);

export default router;
