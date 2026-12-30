import { razorpay } from "../config/razorpay.js";
import { pool } from "../db/postgres.js";
import logger from "../utils/logger.js";

// Sends the money back for every order marked "refund_due". If it fails, the mark stays and the next run tries again.
export const refundPayments = async () => {
    const { rows: orders } = await pool.query(
        `SELECT id, gateway_payment_id AS "paymentId" FROM orders WHERE payment_status = 'refund_due'`
    );
    for (const { id, paymentId } of orders) {
        try {
            // Ask first: if we stopped right after a refund, the money is already on its way.
            const payment = await razorpay.payments.fetch(paymentId);
            const amount = payment.amount - payment.amount_refunded;
            if (amount > 0) await razorpay.payments.refund(paymentId, { amount });
            await pool.query(
                "UPDATE orders SET payment_status = 'refunded', updated_at = now() WHERE id = $1 AND payment_status = 'refund_due'",
                [id]
            );
        } catch (error) {
            logger.error("Refund failed, trying again soon", { orderId: id, reason: error.error?.description || error.message });
        }
    }
};
