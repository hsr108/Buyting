import { pool } from "./postgres.js";

// The shop and the webhook both call this. The one that comes second changes nothing.
// Money that arrives for an order that is already cancelled has to go back.
export const confirmPayment = (gatewayOrderId, gatewayPaymentId) =>
    pool.query(
        `UPDATE orders
         SET payment_status = CASE WHEN status = 'pending' THEN 'completed' ELSE 'refund_due' END,
             status = CASE WHEN status = 'pending' THEN 'confirmed' ELSE status END,
             gateway_payment_id = $2, updated_at = now()
         WHERE gateway_order_id = $1 AND payment_status = 'pending'`,
        [gatewayOrderId, gatewayPaymentId]
    );
