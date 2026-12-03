
import express from "express";
import multer from "multer";

import {
    test,
    updateUser
} from "../controllers/user.contoller.js";

import { verifyToken } from "../utilis/verifyUser.js";

const router = express.Router();

// Store uploaded images temporarily in memory
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 2 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed!"));
        }
    }
});

// Test route
router.get("/test", test);

// Protected profile update route
router.put(
    "/update/:id",
    verifyToken,
    upload.single("avatar"),
    updateUser
);

// Protected authentication test
router.get("/profile-test", verifyToken, (req, res) => {
    res.status(200).json({
        message: "You are authenticated!",
        user: req.user
    });
});

export default router;
