
import express from "express";
import multer from "multer";
import { verifyToken } from "../utilis/verifyUser.js";
import { uploadImage } from "../controllers/upload.controller.js";

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 50 * 1024 * 1024,
    },

    fileFilter: (req, file, cb) => {
        const isImage = file.mimetype.startsWith("image/");

        const isVideo = [
            "video/mp4",
            "video/quicktime",
        ].includes(file.mimetype);

        if (isImage || isVideo) {
            cb(null, true);
        } else {
            cb(
                new Error("Only images, MP4 and MOV videos are allowed.")
            );
        }
    },
});

router.post(
    "/",
    verifyToken,
    (req, res, next) => {
        console.log("1. AUTHENTICATION PASSED");
        next();
    },
    upload.single("image"),
    (req, res, next) => {
        console.log("2. MULTER PASSED");
        console.log("File received:", !!req.file);
        next();
    },
    uploadImage
);

export default router;
