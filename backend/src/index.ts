// ═══════════════════════════════════════════════════════════════════════════
// OAKYA BACKEND - MAIN SERVER ENTRY POINT
// Production-ready Express server for Render deployment
// ═══════════════════════════════════════════════════════════════════════════

import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

// Load environment variables FIRST
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

// ─────────────────────────────────────────────────────────────────────────────
// SECURITY MIDDLEWARE
// ─────────────────────────────────────────────────────────────────────────────

// Helmet for security headers
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false, // Disable CSP for API server
}));

// CORS configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(",") || [
    "http://localhost:3000",
    "http://localhost:5173",
];
app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or Postman)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"],
}));

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request logging (simple version)
app.use((req: Request, _res: Response, next: NextFunction) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
});

// ─────────────────────────────────────────────────────────────────────────────
// HEALTH CHECK (always available, no Firebase required)
// ─────────────────────────────────────────────────────────────────────────────
let firebaseInitialized = false;

app.get("/health", (_req: Request, res: Response) => {
    res.json({
        status: "healthy",
        timestamp: new Date().toISOString(),
        firebase: firebaseInitialized ? "connected" : "not configured",
    });
});

app.get("/health/ping", (_req: Request, res: Response) => {
    res.send("pong");
});

// Root endpoint
app.get("/", (_req: Request, res: Response) => {
    res.json({
        name: "Oakya Backend API",
        version: "1.0.0",
        status: "running",
        firebaseConnected: firebaseInitialized,
        documentation: "/api/v1",
        health: "/health",
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// ASYNC INITIALIZATION - Initialize Firebase and mount routes
// ─────────────────────────────────────────────────────────────────────────────
async function initializeApp() {
    try {
        // Try to initialize Firebase
        const { initializeFirebase } = await import("./config/firebase");
        initializeFirebase();
        firebaseInitialized = true;
        console.log("✓ Firebase initialized successfully");

        // Import and mount routes (they require Firebase)
        const { errorHandler, notFoundHandler } = await import("./middleware/errorHandler");
        const authRoutes = (await import("./routes/auth")).default;
        const productRoutes = (await import("./routes/products")).default;
        const orderRoutes = (await import("./routes/orders")).default;
        const paymentRoutes = (await import("./routes/payments")).default;
        const shippingRoutes = (await import("./routes/shipping")).default;
        const adminRoutes = (await import("./routes/admin")).default;
        const webhookRoutes = (await import("./routes/webhooks")).default;

        // Webhook routes
        app.use("/webhooks", webhookRoutes);

        // API v1 routes
        const apiV1 = express.Router();
        apiV1.use("/auth", authRoutes);
        apiV1.use("/products", productRoutes);
        apiV1.use("/orders", orderRoutes);
        apiV1.use("/payments", paymentRoutes);
        apiV1.use("/shipping", shippingRoutes);
        apiV1.use("/admin", adminRoutes);
        app.use("/api/v1", apiV1);

        // Error handlers (must be last)
        app.use(notFoundHandler);
        app.use(errorHandler);

    } catch (error: any) {
        console.warn("⚠️  Firebase not initialized:", error.message);
        console.warn("⚠️  API routes will return 503 errors");

        // Return 503 for all API routes if Firebase is not initialized
        app.use("/api", (_req: Request, res: Response) => {
            res.status(503).json({
                success: false,
                error: {
                    code: "SERVICE_UNAVAILABLE",
                    message: "Firebase is not configured. Please set up Firebase credentials.",
                },
            });
        });

        app.use("/webhooks", (_req: Request, res: Response) => {
            res.status(503).json({
                success: false,
                error: {
                    code: "SERVICE_UNAVAILABLE",
                    message: "Firebase is not configured.",
                },
            });
        });

        // 404 handler for other routes
        app.use((_req: Request, res: Response) => {
            res.status(404).json({
                success: false,
                error: {
                    code: "NOT_FOUND",
                    message: "Route not found",
                },
            });
        });
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// SERVER STARTUP
// ─────────────────────────────────────────────────────────────────────────────

initializeApp().then(() => {
    app.listen(PORT, () => {
        console.log("═══════════════════════════════════════════════════════════════");
        console.log("  OAKYA BACKEND SERVER");
        console.log("═══════════════════════════════════════════════════════════════");
        console.log(`  Environment: ${process.env.NODE_ENV || "development"}`);
        console.log(`  Port: ${PORT}`);
        console.log(`  Firebase: ${firebaseInitialized ? "✓ Connected" : "✗ Not configured"}`);
        console.log(`  Time: ${new Date().toISOString()}`);
        console.log("═══════════════════════════════════════════════════════════════");
        console.log("  Server is ready to accept requests");
        console.log("═══════════════════════════════════════════════════════════════");
    });
});

export default app;
