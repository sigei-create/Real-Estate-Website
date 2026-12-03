
import cloudinary from "../utilis/cloudinary.js";

export const uploadImage = (req, res) => {
    console.log("UPLOAD REQUEST RECEIVED");

    if (!req.file) {
        return res.status(400).json({
            message: "Please select an image or video to upload.",
        });
    }

    const isVideo = req.file.mimetype.startsWith("video/");
    const isImage = req.file.mimetype.startsWith("image/");

    if (!isImage && !isVideo) {
        return res.status(400).json({
            message: "Only images and videos are allowed.",
        });
    }

    // Video limit: 50MB
    if (isVideo && req.file.size > 50 * 1024 * 1024) {
        return res.status(400).json({
            message: "Video must be smaller than 50MB.",
        });
    }

    // Image limit: 5MB
    if (isImage && req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({
            message: "Image must be smaller than 5MB.",
        });
    }

    console.log("File name:", req.file.originalname);
    console.log("File type:", req.file.mimetype);
    console.log("File size:", req.file.size);

    const uploadStream = cloudinary.uploader.upload_stream(
        {
            folder: isVideo
                ? "real-estate/listing-videos"
                : "real-estate/listings",
            resource_type: isVideo ? "video" : "image",
        },
        (error, result) => {
            if (error) {
                console.error("CLOUDINARY ERROR:", error);

                return res.status(500).json({
                    message: "File upload failed.",
                    error: error.message,
                });
            }

            console.log("CLOUDINARY UPLOAD SUCCESS!");

            return res.status(200).json({
                imageUrl: result.secure_url,
                publicId: result.public_id,
                fileType: isVideo ? "video" : "image",
            });
        }
    );

    uploadStream.on("error", (error) => {
        console.error("UPLOAD STREAM ERROR:", error);

        if (!res.headersSent) {
            return res.status(500).json({
                message: "Upload stream failed.",
                error: error.message,
            });
        }
    });

    uploadStream.end(req.file.buffer);
};
