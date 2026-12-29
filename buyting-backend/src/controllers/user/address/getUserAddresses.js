import { addressFields } from "../../../db/addressFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getUserAddresses = asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
        `SELECT ${addressFields} FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at`,
        [req.user._id]
    );
    return res.status(200).json(new ApiResponse(200, rows, "Addresses retrieved successfully"));
});
