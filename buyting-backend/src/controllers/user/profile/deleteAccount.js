import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const deleteAccount = asyncHandler(async (req, res) => {
    // The row stays, because old orders point to it. The email becomes free for a new account.
    const { rowCount } = await pool.query(
        `UPDATE users
         SET is_active = false, refresh_token = NULL, updated_at = now(),
             email = 'deleted_' || id || '_' || email,
             google_id = 'deleted_' || id || '_' || google_id
         WHERE id = $1 AND NOT EXISTS (
             SELECT 1 FROM orders
             WHERE user_id = $1 AND status IN ('pending', 'confirmed', 'processing', 'shipped')
         )`,
        [req.user._id]
    );
    if (!rowCount) throw new ApiError(400, "Cannot delete account with pending orders");

    return res.status(200).json(new ApiResponse(200, {}, "Account deleted successfully"));
});
