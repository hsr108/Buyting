import { razorpay } from "../config/razorpay.js";
import { confirmPayment } from "../db/confirmPayment.js";
import { pool } from "../db/postgres.js";
import { releaseOrder } from "../db/releaseOrder.js";
import { withTransaction } from "../db/withTransaction.js";
import logger from "../utils/logger.js";

const cancelIfStillUnpaid = (orderId) =>
    withTransaction(async (client) => {
        // FOR UPDATE locks the order, so a payment that arrives now has to wait.
        const { rows: [order] } = await client.query("SELECT status FROM orders WHERE id = $1 FOR UPDATE", [orderId]);
        if (order.status === "pending") await releaseOrder(client, orderId, "Not paid within 15 minutes");
    });

// Cancels online orders that nobody paid, so other customers can buy the products.
// It also looks at orders cancelled just now, because the customer may have paid a moment before.
export const checkUnpaidOrders = async () => {
    const { rows: orders } = await pool.query(
        `SELECT id, status, gateway_order_id AS "gatewayId" FROM orders
         WHERE payment_method = 'online' AND payment_status = 'pending'
           AND ((status = 'pending' AND created_at < now() - interval '15 minutes')
                OR cancelled_at > now() - interval '5 minutes')`
    );
    for (const { id, status, gatewayId } of orders) {
        try {
            // Our own data can be behind, so ask Razorpay if the money came in.
            const payments = gatewayId ? (await razorpay.orders.fetchPayments(gatewayId)).items : [];
            const paid = payments.find((payment) => payment.status === "captured");
            if (paid) await confirmPayment(gatewayId, paid.id);
            else if (status === "pending") await cancelIfStillUnpaid(id);
        } catch (error) {
            logger.error("Could not check an unpaid order", { orderId: id, reason: error.error?.description || error.message });
        }
    }
};
