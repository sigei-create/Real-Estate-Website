
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

// Create JWT token
const createToken = (userId) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
};

// Cookie settings
const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000
};

// ===============================
// SIGN UP
// ===============================
export const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password."
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        const { password: removedPassword, ...userDetails } =
            newUser.toObject();

        return res.status(201).json({
            message: "User registered successfully!",
            user: userDetails
        });

    } catch (error) {
        console.error("Signup error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        return res.status(500).json({
            message: "Something went wrong during registration."
        });
    }
};

// ===============================
// SIGN IN
// ===============================
export const signin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password."
            });
        }

        const validUser = await User.findOne({ email });

        if (!validUser) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            validUser.password
        );
        console.log("Password comparison result:", validPassword);
console.log("Stored password hash exists:", !!validUser.password);

        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid credentials."
            });
        }

        const token = createToken(validUser._id);

        const { password: removedPassword, ...userDetails } =
            validUser.toObject();

        return res
            .cookie("access_token", token, cookieOptions)
            .status(200)
            .json({
                message: "Login successful!",
                user: userDetails
            });

    } catch (error) {
        console.error("Signin error:", error);

        return res.status(500).json({
            message: error.message || "Internal Server Error"
        });
    }
};

// ===============================
// GOOGLE AUTHENTICATION
// ===============================
export const google = async (req, res) => {
    try {
        const { name, email, photo } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                message: "Google account name and email are required."
            });
        }

        let user = await User.findOne({ email });

        if (!user) {
            const generatedPassword = Math.random()
                .toString(36)
                .slice(-8);

            const hashedPassword = await bcrypt.hash(
                generatedPassword,
                10
            );

            const newUser = new User({
                name:
                    name.split(" ").join("").toLowerCase() +
                    Math.random().toString(36).slice(-4),
                email,
                password: hashedPassword,
                avatar: photo || ""
            });

            user = await newUser.save();
        }

        const token = createToken(user._id);

        const { password: removedPassword, ...userDetails } =
            user.toObject();

        return res
            .cookie("access_token", token, cookieOptions)
            .status(200)
            .json({
                message: "Google authentication successful!",
                user: userDetails
            });

    } catch (error) {
        console.error("Google authentication error:", error);

        return res.status(500).json({
            message: "Something went wrong during Google authentication."
        });
    }
};
