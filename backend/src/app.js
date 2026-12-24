const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const corsOptions = require("./config/cors");
const env = require("./config/env");
const apiRoutes = require("./routes");
const errorMiddleware = require("./middlewares/error.middleware");
const { sendBrevoEmail } = require("./services/email.service");

const app = express();

// Trust first proxy (Render) so express-rate-limit uses real client IP
app.set("trust proxy", 1);

// Security and request configuration
app.disable("x-powered-by");

app.use(cors(corsOptions));

app.use(express.json({ limit: "10mb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "10mb",
}));

app.use(cookieParser());

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "RasaRoute API is running",
    });
});

// Brevo API key keep-alive endpoint
app.post("/keep-key-active", async (req, res) => {
    const cronSecret = req.get("x-cron-secret");
    if (!env.CRON_SECRET || !cronSecret || cronSecret !== env.CRON_SECRET) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }

    try {
        await sendBrevoEmail({
            to: env.SENDER_EMAIL,
            name: env.SENDER_NAME,
            subject: "RasaRoute Brevo Keep-Alive",
            htmlContent: "<p>Brevo API key keep-alive ping.</p>",
        });

        return res.status(200).json({
            success: true,
            message: "Keep-alive email sent",
        });
    } catch (error) {
        console.error("Keep-alive email failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to send keep-alive email",
        });
    }
});

// API routes
app.use("/api", apiRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

// Centralized error handler (must be last)
app.use(errorMiddleware);

module.exports = app;