import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
    // Same rule as the chart: unpaid, cancelled and refunded orders do not count.
    const { rows: [revenue] } = await pool.query(
        `SELECT (coalesce(round(avg(total_paise)), 0) / 100)::float8 AS "averageOrderValue"
         FROM orders WHERE status NOT IN ('pending', 'cancelled', 'refunded')`
    );
    const { rows: recentOrders } = await pool.query(
        `SELECT o.id AS "_id", o.status, (o.total_paise / 100.0)::float8 AS total, o.created_at AS "createdAt",
                json_build_object('name', u.name) AS "user"
         FROM orders o JOIN users u ON u.id = o.user_id
         ORDER BY o.created_at DESC, o.id DESC LIMIT 5`
    );
    // Archived products are not sold any more, so nobody has to restock them.
    const { rows: lowStockProducts } = await pool.query(
        `SELECT id AS "_id", name, stock FROM products
         WHERE status = 'active' AND stock < 10
         ORDER BY stock, name LIMIT 5`
    );

    const stats = { revenue, recentActivity: { recentOrders, lowStockProducts } };
    return res.status(200).json(new ApiResponse(200, stats, "Dashboard statistics retrieved successfully"));
});
