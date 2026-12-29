import { orderFields } from "../../../db/orderFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getAllOrders = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const status = req.query.status || null; // null means every status

    const { rows: [{ total }] } = await pool.query(
        "SELECT count(*)::int AS total FROM orders WHERE $1::text IS NULL OR status = $1",
        [status]
    );
    const { rows: orders } = await pool.query(
        `SELECT ${orderFields}, json_build_object('_id', u.id, 'name', u.name) AS "user"
         FROM orders o JOIN users u ON u.id = o.user_id
         WHERE $1::text IS NULL OR o.status = $1
         ORDER BY o.created_at DESC, o.id DESC
         LIMIT $2 OFFSET $3`,
        [status, limit, (page - 1) * limit]
    );

    const pagination = { total, page, limit, pages: Math.ceil(total / limit) };
    return res.status(200).json(new ApiResponse(200, { orders, pagination }, "Orders retrieved successfully"));
});