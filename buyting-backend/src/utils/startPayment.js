import { razorpay } from "../config/razorpay.js";
import { pool } from "../db/postgres.js";
import { ApiError } from "./ApiError.js";
import logger from "./logger.js";

// Tells Razorpay how much to collect for this order. Returns what the shop needs to open the payment window.
export const startPayment = async (orderId) => {
    const { rows: [order] } = await pool.query(
        `SELECT order_number, total_paise AS amount, gateway_order_id AS "gatewayId" FROM orders WHERE id = $1`,
        [orderId]
    );
    let { gatewayId } = order;

    if (!gatewayId) {
        const created = await razorpay.orders
            .create({ amount: order.amount, currency: "INR", receipt: order.order_number })
            .catch((error) => {
                logger.error("Razorpay did not start the payment", { reason: error.error?.description || error.message });
                throw new ApiError(502, "Online payment is not working right now. Please try again.");
            });
        // COALESCE keeps the first id, so two clicks at once pay for the same Razorpay order.
        const { rows: [saved] } = await pool.query(
            `UPDATE orders SET gateway_order_id = COALESCE(gateway_order_id, $2) WHERE id = $1
             RETURNING gateway_order_id AS "gatewayId"`,
            [orderId, created.id]
        );
        gatewayId = saved.gatewayId;
    }

    return { key: process.env.RAZORPAY_KEY_ID, gatewayId, amount: order.amount };
};