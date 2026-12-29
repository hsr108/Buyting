import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const toggleUserActiveStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (id === req.user._id) throw new ApiError(400, "You cannot block your own account");

    const { rows: [user] } = await pool.query(
        `UPDATE users SET is_active = NOT is_active, updated_at = now() WHERE id = $1
         RETURNING is_active AS "isActive"`,
        [id]
    );
    if (!user) throw new ApiError(404, "User not found");

    const message = `User ${user.isActive ? "unblocked" : "blocked"} successfully`;
    return res.status(200).json(new ApiResponse(200, user, message));
});
