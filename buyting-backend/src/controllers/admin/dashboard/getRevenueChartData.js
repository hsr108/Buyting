import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

// Today and the 6 days before it. A day starts at midnight in India, not in UTC.
// A pending order is an online order that is not paid yet, so it is not a sale.
export const getRevenueChartData = asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
        `SELECT to_char(created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS date,
                (sum(total_paise) / 100.0)::float8 AS revenue,
                count(*)::int AS orders
         FROM orders
         WHERE status NOT IN ('pending', 'cancelled', 'refunded')
           AND created_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') - interval '6 days')
                             AT TIME ZONE 'Asia/Kolkata'
         GROUP BY date ORDER BY date`
    );
    return res.status(200).json(new ApiResponse(200, rows, "Revenue chart data retrieved successfully"));
});
