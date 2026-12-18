import rateLimit from "express-rate-limit";

export const AuthLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 mins
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            statusCode: 429,
            data: null,
            message: "Too many requests, please try again later.",
            success: false,
            errors: [],
        });
    },
});