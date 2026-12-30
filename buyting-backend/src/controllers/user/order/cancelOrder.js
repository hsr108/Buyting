import { releaseOrder } from "../../../db/releaseOrder.js";
import { withTransaction } from "../../../db/withTransaction.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const cancelOrder = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const getsMoneyBack = await withTransaction(async (client) => {
        // FOR UPDATE locks the order, so only one click can cancel it.
        const { rows: [order] } = await client.query(
            "SELECT status FROM orders WHERE id = $1 AND user_id = $2 FOR UPDATE",
            [id, req.user._id]
        );
        if (!order) throw new ApiError(404, "Order not found");
        if (!["pending", "confirmed"].includes(order.status)) {
            throw new ApiError(400, `This order is already ${order.status}, so it cannot be cancelled.`);
        }
        return releaseOrder(client, id, req.body.reason || "Cancelled by customer");
    });

    const message = getsMoneyBack ? "Your order is cancelled. We are sending your money back." : "Your order is cancelled.";
    return res.status(200).json(new ApiResponse(200, { orderId: id, status: "cancelled" }, message));
});
