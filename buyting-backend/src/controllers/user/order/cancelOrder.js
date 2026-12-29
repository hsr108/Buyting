import { returnStock } from "../../../db/returnStock.js";
import { withTransaction } from "../../../db/withTransaction.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const cancelOrder = asyncHandler(async (req, res) => {
    const { id } = req.params;

    await withTransaction(async (client) => {
        // Check and change the status in one step, so only one click can cancel the order.
        const { rowCount } = await client.query(
            `UPDATE orders
             SET status = 'cancelled', cancelled_at = now(), updated_at = now(), cancellation_reason = $3
             WHERE id = $1 AND user_id = $2 AND status IN ('pending', 'confirmed')`,
            [id, req.user._id, req.body.reason || "Cancelled by customer"]
        );

        if (!rowCount) {
            const { rows: [order] } = await client.query(
                "SELECT status FROM orders WHERE id = $1 AND user_id = $2",
                [id, req.user._id]
            );
            if (!order) throw new ApiError(404, "Order not found");
            throw new ApiError(400, `This order is already ${order.status}, so it cannot be cancelled.`);
        }

        await returnStock(client, id);
    });

    return res.status(200).json(
        new ApiResponse(200, { orderId: id, status: "cancelled" }, "Order cancelled successfully")
    );
});