require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const client = require("prom-client");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10kb" }));

// Prometheus metrics
client.collectDefaultMetrics();

const httpRequests = new client.Counter({
    name: "campusfix_http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status"]
});

app.use((req, res, next) => {
    res.on("finish", () => {
        httpRequests.inc({
            method: req.method,
            route: req.route?.path || req.path,
            status: res.statusCode
        });
    });

    next();
});

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CampusFix is healthy",
        timestamp: new Date()
    });
});

// Metrics endpoint
app.get("/metrics", async (req, res) => {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
});

// Complaint APIs
app.use("/api/complaints", require("./routes/complaintRoutes"));

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`CampusFix server running on port ${PORT}`);
    });
};

startServer().catch((error) => {
    console.error("Server startup failed:", error);
    process.exit(1);
});