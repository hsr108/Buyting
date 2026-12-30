import { findOrderItems } from "../../../db/findOrderItems.js";
import { orderFields } from "../../../db/orderFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { getEstimatedDelivery } from "../../../utils/getEstimatedDelivery.js";
import { getOrderTimeline } from "../../../utils/getOrderTimeline.js";
import { startPayment } from "../../../utils/startPayment.js";

export const getOrderById = asyncHandler(async (req, res) => {
    const { rows: [order] } = await pool.query(
        `SELECT ${orderFields} FROM orders o WHERE o.id = $1 AND o.user_id = $2`,
        [req.params.id, req.user._id]
    );
    if (!order) throw new ApiError(404, "Order not found");

    // Name and price come from the order, so they stay the same when the product changes.
    const items = await findOrderItems(order._id);

    // Lets the customer pay later. If Razorpay is down, the order still shows, just without the pay button.
    const payment = order.status === "pending" ? await startPayment(order._id).catch(() => null) : null;

    const deliveryDate = getEstimatedDelivery(order.createdAt, order.shippingAddress.postalCode);
    const details = { ...order, items, payment, deliveryDate, timeline: getOrderTimeline(order) };
    return res.status(200).json(new ApiResponse(200, details, "Order retrieved successfully"));
});