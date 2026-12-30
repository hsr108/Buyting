import { addressFields } from "../../../db/addressFields.js";
import { orderFields } from "../../../db/orderFields.js";
import { pool } from "../../../db/postgres.js";
import { userFields } from "../../../db/userFields.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getUserById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const { rows: [user] } = await pool.query(`SELECT ${userFields} FROM users WHERE id = $1`, [id]);
    if (!user) throw new ApiError(404, "User not found");

    const { rows: addresses } = await pool.query(
        `SELECT ${addressFields} FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, id`,
        [id]
    );
    // Unpaid, cancelled and refunded orders are not money spent.
    const { rows: [stats] } = await pool.query(
        `SELECT count(*)::int AS "orderCount",
                (coalesce(sum(total_paise) FILTER (WHERE status NOT IN ('pending', 'cancelled', 'refunded')), 0) / 100.0)::float8
                    AS "totalSpent"
         FROM orders WHERE user_id = $1`,
        [id]
    );
    const { rows: recentOrders } = await pool.query(
        `SELECT ${orderFields} FROM orders o WHERE o.user_id = $1 ORDER BY o.created_at DESC, o.id DESC LIMIT 5`,
        [id]
    );

    const details = { user: { ...user, addresses }, stats, recentOrders };
    return res.status(200).json(new ApiResponse(200, details, "User details retrieved successfully"));
});
