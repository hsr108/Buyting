import { pool } from "../../db/postgres.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const logoutUser = asyncHandler(async (req, res) => {
    await pool.query("UPDATE users SET refresh_token = NULL WHERE id = $1", [req.user._id]);

    return res
        .status(200)
        .clearCookie("accessToken")
        .clearCookie("refreshToken")
        .json(new ApiResponse(200, {}, "Logout successful"));
});
