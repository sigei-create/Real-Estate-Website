
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import userRoutes from "./routes/user.route.js";
import authRoutes from "./routes/auth.route.js";
import listingRoutes from "./routes/listing.route.js";
import uploadRoutes from "./routes/upload.route.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local environment variables.
// Render will provide production variables through its dashboard.
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 3001;
const clientDistPath = path.resolve(__dirname, "../client/dist");

app.set("trust proxy", 1);

// Middleware
app.use(express.json());
app.use(cookieParser());

// API routes
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/listing", listingRoutes);
app.use("/api/upload", uploadRoutes);

// Serve the production React application
app.use(express.static(clientDistPath));

// React Router fallback and API 404 handling
app.use((req, res, next) => {
    if (req.path === "/api" || req.path.startsWith("/api/")) {
        return res.status(404).json({
            message: "API route not found.",
        });
    }

    res.sendFile(
        path.join(clientDistPath, "index.html"),
        (error) => {
            if (error) next(error);
        }
    );
});

// Connect database and start server
if (!process.env.MONGO) {
    console.error("MONGO environment variable is missing.");
    process.exit(1);
}

mongoose
    .connect(process.env.MONGO)
    .then(() => {
        console.log("Connected to MongoDB successfully!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });
