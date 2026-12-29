import { pool } from "../../../db/postgres.js";
import { userFields } from "../../../db/userFields.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const updateUserProfile = asyncHandler(async (req, res) => {
    // COALESCE keeps the old value when a field was not sent.
    const { rows: [user] } = await pool.query(
        `UPDATE users
         SET name = COALESCE($2, name), phone = COALESCE($3, phone), updated_at = now()
         WHERE id = $1
         RETURNING ${userFields}`,
        [req.user._id, req.body.name, req.body.phone]
    );
    return res.status(200).json(new ApiResponse(200, user, "Profile updated successfully"));
});
