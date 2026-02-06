// ═══════════════════════════════════════════════════════════════════════════
// HEALTH CHECK ROUTES
// ═══════════════════════════════════════════════════════════════════════════

import { Router, Request, Response } from "express";
import { getFirestore } from "../config/firebase";

const router = Router();

// GET /health - Basic health check
router.get("/", async (_req: Request, res: Response) => {
    try {
        // Test Firestore connection
        const db = getFirestore();
        await db.collection("_health").doc("ping").set({
            timestamp: new Date().toISOString(),
        });

        res.json({
            success: true,
            data: {
                status: "healthy",
                timestamp: new Date().toISOString(),
                services: {
                    server: "up",
                    firestore: "connected",
                },
            },
        });
    } catch (error: any) {
        res.status(503).json({
            success: false,
            data: {
                status: "unhealthy",
                timestamp: new Date().toISOString(),
                services: {
                    server: "up",
                    firestore: "error",
                },
                error: error.message,
            },
        });
    }
});

// GET /health/ping - Simple ping (no DB check)
router.get("/ping", (_req: Request, res: Response) => {
    res.json({
        success: true,
        data: {
            message: "pong",
            timestamp: new Date().toISOString(),
        },
    });
});

export default router;
