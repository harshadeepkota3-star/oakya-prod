// ═══════════════════════════════════════════════════════════════════════════
// OAKYA BACKEND - MAIN SERVER ENTRY POINT
// Standalone Express Server (No Firebase)
// ═══════════════════════════════════════════════════════════════════════════

import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import connectDB from "./config/db";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

// Route imports
import authRoutes from "./routes/auth";
// We will update these routes next to use Mongoose
import productRoutes from "./routes/products";
import orderRoutes from "./routes/orders";
import paymentRoutes from "./routes/payments";
import shippingRoutes from "./routes/shipping";
import adminRoutes from "./routes/admin";
import webhookRoutes from "./routes/webhooks";

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE
// ─────────────────────────────────────────────────────────────────────────────

app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
}));

const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(",") || [
    "http://localhost:3000",
    "http://localhost:5173",
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request logging
app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ─────────────────────────────────────────────────────────────────────────────
// API ROUTES
// ─────────────────────────────────────────────────────────────────────────────

app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

const apiV1 = express.Router();
apiV1.use("/auth", authRoutes);
apiV1.use("/products", productRoutes);
apiV1.use("/orders", orderRoutes);
apiV1.use("/payments", paymentRoutes);
apiV1.use("/shipping", shippingRoutes);
apiV1.use("/admin", adminRoutes);
apiV1.use("/webhooks", webhookRoutes);

app.use("/api/v1", apiV1);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

// ─────────────────────────────────────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
    console.log("═══════════════════════════════════════════════════════════════");
    console.log(`  OAKYA BACKEND - LISTENING ON PORT ${PORT}`);
    console.log(`  Environment: ${process.env.NODE_ENV || "development"}`);
    console.log("═══════════════════════════════════════════════════════════════");
});

export default app;
