import { confirmPayment } from "../../db/confirmPayment.js";
import { pool } from "../../db/postgres.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { isSignedBy } from "../../utils/isSignedBy.js";

const findOrder = async (id, userId) => (await pool.query(
    `SELECT status, payment_status AS "paymentStatus", gateway_order_id AS "gatewayId"
     FROM orders WHERE id = $1 AND user_id = $2 AND gateway_order_id IS NOT NULL`,
    [id, userId]
)).rows[0];

// The shop calls this right after Razorpay's window says "paid".
export const verifyPayment = asyncHandler(async (req, res) => {
    const { orderId, paymentId, signature } = req.body;
    const order = await findOrder(orderId, req.user._id);
    if (!order) throw new ApiError(404, "Order not found");

    // Uses the Razorpay id from our database, so a payment for a cheap order cannot confirm another one.
    if (!isSignedBy(process.env.RAZORPAY_KEY_SECRET, `${order.gatewayId}|${paymentId}`, signature)) {
        throw new ApiError(400, "We could not confirm this payment");
    }
    await confirmPayment(order.gatewayId, paymentId);

    const { status, paymentStatus } = await findOrder(orderId, req.user._id);
    if (paymentStatus === "refund_due") {
        throw new ApiError(409, "This order was cancelled before you paid. We are sending your money back.");
    }
    return res.status(200).json(new ApiResponse(200, { status, paymentStatus }, "Payment received"));
});
