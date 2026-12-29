import { orderFields } from "../../../db/orderFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getUserOrders = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const { rows: [{ total }] } = await pool.query(
        "SELECT count(*)::int AS total FROM orders WHERE user_id = $1",
        [req.user._id]
    );
    // o.id decides between equal times, so no order shows on two pages.
    const { rows: orders } = await pool.query(
        `SELECT ${orderFields} FROM orders o WHERE o.user_id = $1
         ORDER BY o.created_at DESC, o.id DESC
         LIMIT $2 OFFSET $3`,
        [req.user._id, limit, (page - 1) * limit]
    );

    const pages = Math.ceil(total / limit);
    const pagination = { total, page, limit, pages, hasNext: page < pages, hasPrev: page > 1 };
    return res.status(200).json(new ApiResponse(200, { orders, pagination }, "Orders retrieved successfully"));
});