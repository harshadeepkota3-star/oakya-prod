// ═══════════════════════════════════════════════════════════════════════════
// ERROR HANDLING MIDDLEWARE
// ═══════════════════════════════════════════════════════════════════════════

import { Request, Response, NextFunction } from "express";

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOM ERROR CLASS
// ─────────────────────────────────────────────────────────────────────────────
export class ApiError extends Error {
    statusCode: number;
    code: string;

    constructor(statusCode: number, code: string, message: string) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = "ApiError";
    }

    static badRequest(message: string, code = "invalid-argument"): ApiError {
        return new ApiError(400, code, message);
    }

    static unauthorized(message = "You must be logged in."): ApiError {
        return new ApiError(401, "unauthenticated", message);
    }

    static forbidden(message = "You don't have permission to access this resource."): ApiError {
        return new ApiError(403, "permission-denied", message);
    }

    static notFound(message = "Resource not found."): ApiError {
        return new ApiError(404, "not-found", message);
    }

    static conflict(message: string): ApiError {
        return new ApiError(409, "already-exists", message);
    }

    static preconditionFailed(message: string): ApiError {
        return new ApiError(412, "failed-precondition", message);
    }

    static resourceExhausted(message: string): ApiError {
        return new ApiError(429, "resource-exhausted", message);
    }

    static internal(message = "Internal server error."): ApiError {
        return new ApiError(500, "internal", message);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// 404 NOT FOUND HANDLER
// ─────────────────────────────────────────────────────────────────────────────
export function notFoundHandler(
    req: Request,
    res: Response,
    _next: NextFunction
): void {
    res.status(404).json({
        success: false,
        error: {
            code: "not-found",
            message: `Route ${req.method} ${req.path} not found`,
        },
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// GLOBAL ERROR HANDLER
// ─────────────────────────────────────────────────────────────────────────────
export function errorHandler(
    error: Error | ApiError,
    req: Request,
    res: Response,
    _next: NextFunction
): void {
    console.error("Error:", {
        name: error.name,
        message: error.message,
        path: req.path,
        method: req.method,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });

    // Handle ApiError
    if (error instanceof ApiError) {
        res.status(error.statusCode).json({
            success: false,
            error: {
                code: error.code,
                message: error.message,
            },
        });
        return;
    }

    // Handle validation errors (e.g., from express-validator)
    if (error.name === "ValidationError") {
        res.status(400).json({
            success: false,
            error: {
                code: "validation-error",
                message: error.message,
            },
        });
        return;
    }

    // Handle JSON parsing errors
    if (error instanceof SyntaxError && "body" in error) {
        res.status(400).json({
            success: false,
            error: {
                code: "invalid-json",
                message: "Invalid JSON in request body",
            },
        });
        return;
    }

    // Default to 500 internal server error
    res.status(500).json({
        success: false,
        error: {
            code: "internal",
            message: process.env.NODE_ENV === "production"
                ? "Internal server error"
                : error.message,
        },
    });
}
