
import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import { errorHandler } from "../utilis/error.js";
import cloudinary from "../utilis/cloudinary.js";

// TEST USER ROUTE
export const test = (req, res) => {
    res.json({
        message: "User route is working!"
    });
};

// Upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "real-estate/avatars",
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        uploadStream.end(fileBuffer);
    });
};

// UPDATE USER
export const updateUser = async (req, res, next) => {
    try {
        // Check account ownership
        if (req.user.id !== req.params.id) {
            return next(
                errorHandler(403, "You can update only your account!")
            );
        }

        // Prepare fields to update
        const updateFields = {};

        if (req.body.name !== undefined) {
            updateFields.name = req.body.name;
        }

        if (req.body.email !== undefined) {
            updateFields.email = req.body.email;
        }

        // Save phone number
        if (req.body.phone !== undefined) {
            updateFields.phone = req.body.phone.trim();
        }

        // Hash new password if provided
        if (req.body.password) {
            updateFields.password = await bcrypt.hash(
                req.body.password,
                10
            );
        }

        // Upload avatar to Cloudinary if an image was selected
        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);
            updateFields.avatar = result.secure_url;
        }

        // Check whether anything was submitted
        if (Object.keys(updateFields).length === 0) {
            return res.status(400).json({
                message: "Please provide information to update."
            });
        }

        // Update MongoDB
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            {
                $set: updateFields
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedUser) {
            return next(errorHandler(404, "User not found!"));
        }

        // Remove password from response
        const { password, ...rest } = updatedUser._doc;

        res.status(200).json(rest);

    } catch (error) {
        if (error.code === 11000) {
            return next(
                errorHandler(409, "That email is already in use.")
            );
        }

        next(error);
    }
};
