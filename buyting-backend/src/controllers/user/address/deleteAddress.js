import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const deleteAddress = asyncHandler(async (req, res) => {
    const { rowCount } = await pool.query(
        "DELETE FROM addresses WHERE id = $1 AND user_id = $2",
        [req.params.id, req.user._id]
    );
    if (!rowCount) throw new ApiError(404, "Address not found");

    return res.status(200).json(new ApiResponse(200, {}, "Address deleted successfully"));
});
