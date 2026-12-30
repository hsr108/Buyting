import express from "express";
import cors from "cors";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import path from "path";
import { fileURLToPath } from "url";
import { scheduleDailyCleanup } from "./utils/cleanupTempFiles.js";
import userRoutes from "./routes/user.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import { handleWebhook } from "./controllers/payment/handleWebhook.js";
import { pool } from "./db/postgres.js";
import { asyncHandler } from "./utils/asyncHandler.js";

// Import security middlewares
import { 
    securityHeaders, 
    apiLimiter, 
    authLimiter, 
    xssProtection, 
    parameterPollutionProtection 
} from "./middlewares/security.middleware.js";

// Import routes
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import publicRoutes from "./routes/public.routes.js";

// Import Swagger
import { swaggerDocs } from "./utils/swagger.js";
import logger from "./utils/logger.js";

// Create __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Check for essential environment variables
const requiredEnvVars = [
    'ACCESS_TOKEN_SECRET',
    'REFRESH_TOKEN_SECRET',
    'ACCESS_TOKEN_EXPIRY',
    'REFRESH_TOKEN_EXPIRY',
    'MONGODB_URI',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
if (missingEnvVars.length > 0) {
    console.error('ERROR: Missing required environment variables:', missingEnvVars.join(', '));
    console.error('Please check your .env file');
    logger.error('Missing environment variables', { missing: missingEnvVars });
}

const app = express();

// Trust proxy for correct client IP detection behind proxies like Render
app.set('trust proxy', 1);

// On Render, several proxies stand in front of the API, so req.ip was a proxy and not the visitor.
// This header has the visitor's address. Render's proxy always writes it, so a visitor cannot fake it.
app.use((req, res, next) => {
    const visitor = req.get("CF-Connecting-IP");
    if (visitor) req.headers["x-forwarded-for"] = visitor;
    next();
});

// Apply security middlewares first
app.use(securityHeaders);

// Before the request limit and express.json(): Razorpay may call often, and its signature needs the raw text.
app.post("/api/v1/payment/webhook", express.raw({ type: () => true, limit: "100kb" }), handleWebhook);

app.use(xssProtection);
app.use(parameterPollutionProtection);

// Parse CORS origins from environment
const corsOrigins = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(o => o.trim()) : [];

// Global middlewares
app.use(cors({
    // Allow only whitelisted origins for credentials
    origin: (incomingOrigin, callback) => {
        // Allow non-browser or same-origin requests
        if (!incomingOrigin) return callback(null, true);
        if (corsOrigins.includes(incomingOrigin)) {
            return callback(null, true);
        }
        return callback(new Error(`Origin ${incomingOrigin} not allowed by CORS`));
    },
    credentials: true,
    // Enhanced CORS security
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
    maxAge: 86400, // Cache preflight requests for 1 day
}));

// After cors(), so the shop can read the message when a customer is blocked.
// /api/health has no limit, because the host checks it all the time.
app.use("/api/v1/auth", authLimiter);
app.use("/api/v1", apiLimiter);

// Increase JSON body size limit slightly but still keep it restricted
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, "../public")));

// Initialize Swagger - IMPORTANT: Initialize before routes
const PORT = process.env.PORT || 8000;
swaggerDocs(app, PORT);

// Health check endpoint
app.get("/api/health", asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT count(*)::int AS products FROM products");
    res.status(200).json({
        success: true,
        message: "API is running",
        products: rows[0].products,
        timestamp: new Date()
    });
}));

// Root endpoint - added for Render
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Buyting API is running",
        version: "1.0.0",
        docs: "/api-docs"
    });
});

// Mount routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/public", publicRoutes);
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/payment", paymentRoutes);
// app.use("/api/v1/products", productRoutes);
// ...

// 404 handler
app.use("*", (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Error handling middleware
app.use(errorMiddleware);

export { app };