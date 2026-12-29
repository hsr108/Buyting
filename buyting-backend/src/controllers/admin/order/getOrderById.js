import { nextOrderStatuses } from "../../../constants/nextOrderStatuses.js";
import { findOrderItems } from "../../../db/findOrderItems.js";
import { orderFields } from "../../../db/orderFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getOrderById = asyncHandler(async (req, res) => {
    const { rows: [order] } = await pool.query(
        `SELECT ${orderFields},
                json_build_object('_id', u.id, 'name', u.name, 'email', u.email) AS "user",
                json_build_object('method', o.payment_method, 'status', o.payment_status,
                                  'paymentId', o.gateway_payment_id) AS "paymentInfo"
         FROM orders o JOIN users u ON u.id = o.user_id
         WHERE o.id = $1`,
        [req.params.id]
    );
    if (!order) throw new ApiError(404, "Order not found");

    const items = await findOrderItems(order._id);
    const details = { ...order, items, nextStatuses: nextOrderStatuses[order.status] };
    return res.status(200).json(new ApiResponse(200, details, "Order retrieved successfully"));
});