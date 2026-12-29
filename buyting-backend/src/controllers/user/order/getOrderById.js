import { orderFields } from "../../../db/orderFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { getEstimatedDelivery } from "../../../utils/getEstimatedDelivery.js";
import { getOrderTimeline } from "../../../utils/getOrderTimeline.js";

export const getOrderById = asyncHandler(async (req, res) => {
    const { rows: [order] } = await pool.query(
        `SELECT ${orderFields} FROM orders o WHERE o.id = $1 AND o.user_id = $2`,
        [req.params.id, req.user._id]
    );
    if (!order) throw new ApiError(404, "Order not found");

    // Name and price come from the order, so they stay the same when the product changes.
    const { rows: items } = await pool.query(
        `SELECT json_build_object('_id', p.id, 'name', item.product_name, 'images', p.images) AS product,
                item.quantity, (item.unit_price_paise / 100.0)::float8 AS price
         FROM order_items item JOIN products p ON p.id = item.product_id
         WHERE item.order_id = $1
         ORDER BY item.product_name`,
        [order._id]
    );

    const deliveryDate = getEstimatedDelivery(order.createdAt, order.shippingAddress.postalCode);
    const details = { ...order, items, deliveryDate, timeline: getOrderTimeline(order) };
    return res.status(200).json(new ApiResponse(200, details, "Order retrieved successfully"));
});