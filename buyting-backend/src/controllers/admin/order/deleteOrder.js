import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const deleteOrder = asyncHandler(async (req, res) => {
    // Only finished orders. Any other order still holds stock, or the money of the customer.
    const { rowCount } = await pool.query(
        "DELETE FROM orders WHERE id = $1 AND status IN ('cancelled', 'refunded') AND payment_status <> 'refund_due'",
        [req.params.id]
    );
    if (!rowCount) throw new ApiError(400, "Only cancelled or refunded orders can be deleted, after the money is sent back.");

    return res.status(200).json(new ApiResponse(200, {}, "Order deleted successfully"));
});