import { returnStock } from "./returnStock.js";

// Cancels one order and puts its products back. Returns true when the customer gets money back.
// Call it inside a transaction, after the order is locked and you know that it may be cancelled.
export const releaseOrder = async (client, orderId, reason) => {
    // Only an online payment has a payment id. Cash orders are not paid yet, so they are just cancelled.
    const { rows: [order] } = await client.query(
        `UPDATE orders
         SET status = 'cancelled', cancelled_at = now(), updated_at = now(), cancellation_reason = $2,
             payment_status = CASE WHEN gateway_payment_id IS NULL THEN payment_status ELSE 'refund_due' END
         WHERE id = $1 RETURNING payment_status`,
        [orderId, reason]
    );
    await returnStock(client, orderId);
    return order.payment_status === "refund_due";
};
