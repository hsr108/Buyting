import { pool } from "../db/postgres.js";
import { ApiResponse } from "./ApiResponse.js";
import { createTokens } from "./createTokens.js";

// Every kind of login ends here: save the refresh token, set cookies, send the user.
export const startSession = async (res, user, message) => {
    const { accessToken, refreshToken } = createTokens(user);
    await pool.query("UPDATE users SET refresh_token = $1 WHERE id = $2", [refreshToken, user._id]);

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production"
    };

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(new ApiResponse(200, { user, accessToken, refreshToken }, message));
};