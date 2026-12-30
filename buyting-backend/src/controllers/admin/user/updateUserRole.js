import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const updateUserRole = asyncHandler(async (req, res) => {
    const { id } = req.params;
    // An admin could lock themselves out by mistake.
    if (id === req.user._id) throw new ApiError(400, "You cannot change your own role");

    const { rowCount } = await pool.query(
        "UPDATE users SET role = $2, updated_at = now() WHERE id = $1",
        [id, req.body.role]
    );
    if (!rowCount) throw new ApiError(404, "User not found");

    return res.status(200).json(new ApiResponse(200, {}, "User role updated successfully"));
});
