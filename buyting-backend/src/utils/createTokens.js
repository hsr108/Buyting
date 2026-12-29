import jwt from "jsonwebtoken";

export const createTokens = (user) => ({
    accessToken: jwt.sign(
        { _id: user._id, email: user.email, name: user.name, role: user.role },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
    ),
    refreshToken: jwt.sign(
        { _id: user._id },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
    )
});