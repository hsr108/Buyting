import bcrypt from "bcrypt";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const { rows: [{ password_hash: oldHash }] } = await pool.query(
        "SELECT password_hash FROM users WHERE id = $1",
        [req.user._id]
    );
    if (!oldHash) throw new ApiError(400, "This account uses Google sign-in and has no password");
    if (!(await bcrypt.compare(currentPassword, oldHash))) {
        throw new ApiError(400, "Current password is incorrect");
    }

    await pool.query(
        "UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1",
        [req.user._id, await bcrypt.hash(newPassword, 10)]
    );
    return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"));
});
