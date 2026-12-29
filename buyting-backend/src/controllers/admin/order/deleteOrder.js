import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const deleteOrder = asyncHandler(async (req, res) => {
    // Only finished orders. Any other order still holds stock.
    const { rowCount } = await pool.query(
        "DELETE FROM orders WHERE id = $1 AND status IN ('cancelled', 'refunded')",
        [req.params.id]
    );
    if (!rowCount) throw new ApiError(400, "Only cancelled or refunded orders can be deleted.");

    return res.status(200).json(new ApiResponse(200, {}, "Order deleted successfully"));
});