import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import connectDB from "./config/db.js";
import studentRoutes from "./routes/studentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { logger } from "./middleware/logger.js";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const clientDirectory = fileURLToPath(new URL("../client/dist/", import.meta.url));
const clientEntry = fileURLToPath(new URL("../client/dist/index.html", import.meta.url));

app.use(logger);
app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", authRoutes);
app.use("/api", studentRoutes);
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
    });
});

app.use(express.static(clientDirectory));

app.use((req, res, next) => {
    if (req.method !== "GET" || req.path === "/api" || req.path.startsWith("/api/")) {
        return next();
    }

    res.sendFile(clientEntry, (error) => {
        if (error) next(error);
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

app.use(errorHandler);

const startServer = async () => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is required");
    }

    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    startServer().catch((error) => {
        console.error("Failed to start server:", error.message);
        process.exitCode = 1;
    });
}

export default app;
