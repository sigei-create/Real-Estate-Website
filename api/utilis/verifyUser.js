
import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    const token = req.cookies?.access_token;
    console.log("COOKIE RECEIVED:", !!token);

    if (!token) {
        return res.status(401).json({
            message: "You are not authenticated!"
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                message: "Token is invalid or expired!"
            });
        }

        req.user = user;
        next();
    });
};
