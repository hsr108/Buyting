import { nextOrderStatuses } from "../../../constants/nextOrderStatuses.js";
import { releaseOrder } from "../../../db/releaseOrder.js";
import { withTransaction } from "../../../db/withTransaction.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const updateOrderStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    await withTransaction(async (client) => {
        // FOR UPDATE locks the order, so a customer cannot cancel it at the same moment.
        const { rows: [order] } = await client.query("SELECT status FROM orders WHERE id = $1 FOR UPDATE", [id]);
        if (!order) throw new ApiError(404, "Order not found");
        if (!nextOrderStatuses[order.status].includes(status)) {
            throw new ApiError(400, `An order that is ${order.status} cannot be changed to ${status}.`);
        }

        if (status === "cancelled") {
            await releaseOrder(client, id, "Cancelled by the shop");
            return;
        }
        await client.query("UPDATE orders SET status = $2, updated_at = now() WHERE id = $1", [id, status]);

        // Cash is paid when the order arrives.
        if (status === "delivered") {
            await client.query("UPDATE orders SET payment_status = 'completed' WHERE id = $1", [id]);
        }
        if (status === "refunded") {
            // An online payment goes back through Razorpay (jobs/refundPayments.js). Cash is given back by hand.
            await client.query(
                `UPDATE orders SET payment_status = CASE WHEN gateway_payment_id IS NULL THEN 'refunded' ELSE 'refund_due' END
                 WHERE id = $1`,
                [id]
            );
        }
    });

    return res.status(200).json(new ApiResponse(200, { _id: id, status }, "Order status updated successfully"));
});