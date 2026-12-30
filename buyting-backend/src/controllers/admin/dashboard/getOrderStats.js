import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getOrderStats = asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT status, count(*)::int AS count FROM orders GROUP BY status");
    return res.status(200).json(new ApiResponse(200, rows, "Order statistics retrieved successfully"));
});
