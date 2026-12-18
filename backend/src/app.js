import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ApiError } from "./utils/api-error.js";

const app = express();
app.set("trust proxy", 1);

// Basic configuration
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

// CORS configuration (reflects request origin when CORS_ORIGIN="*" so cookies work cleanly)
const rawCorsOrigin = process.env.CORS_ORIGIN?.trim();
const corsOrigin =
    rawCorsOrigin === "*"
        ? true
        : rawCorsOrigin
            ? rawCorsOrigin.split(",").map((origin) => origin.trim()).filter(Boolean)
            : ["http://localhost:5173", "http://localhost:3000"];

app.use(
    cors({
        origin: corsOrigin,
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Authorization", "Content-Type", "X-Device-Id"],
    })
);

// Import Routes
import healthCheckRouter from "./routes/healthcheck.routes.js";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import materialRouter from "./routes/material.routes.js";
import progressRouter from "./routes/progress.routes.js";

app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/materials", materialRouter);
app.use("/api/v1/progress", progressRouter);

app.get("/", (req, res) => {
    res.send("Welcome to Learnova — A NEW WAY TO LEARN.");
});

// 404 handler for API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        statusCode: 404,
        data: null,
        message: `Route ${req.originalUrl} not found`,
        success: false,
        errors: [],
    });
});

// Central JSON error handler
app.use((err, req, res, next) => {
    let statusCode = err?.statusCode || 500;
    let message = err?.message || "Internal server error";
    let errors = err?.errors || [];

    if (err?.name === "ValidationError") {
        statusCode = 422;
        message = "Validation failed";
        errors = Object.values(err.errors).map((e) => ({
            [e.path]: e.message,
        }));
    } else if (err?.name === "CastError") {
        statusCode = 400;
        message = `Invalid ${err.path || "resource"} value`;
    } else if (err?.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyPattern || {})[0] || "field";
        message = `Duplicate value for ${field}`;
    } else if (err?.name === "JsonWebTokenError" || err?.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Invalid or expired token";
    } else if (!(err instanceof ApiError) && process.env.NODE_ENV === "production") {
        message = "Internal server error";
    }

    res.status(statusCode).json({
        statusCode,
        data: null,
        message,
        success: false,
        errors,
    });
});

export default app;