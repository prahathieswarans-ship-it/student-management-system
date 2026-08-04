import express from "express";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import studentRoutes from "./routes/studentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { logger } from "./middleware/logger.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

app.use(logger);
app.use(express.json());
app.use("/api/auth", authRoutes);


app.get("/", (req, res) => {
    res.send("Welcome to the Student API");
});

app.use("/api", studentRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("❌ Failed to start server");
        console.error(error);
        process.exit(1);
    }
};

startServer();
