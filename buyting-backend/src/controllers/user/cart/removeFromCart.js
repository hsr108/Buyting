import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const removeFromCart = asyncHandler(async (req, res) => {
    const { rowCount } = await pool.query(
        `DELETE FROM cart_items
         WHERE product_id = $2 AND cart_id = (SELECT id FROM carts WHERE user_id = $1)`,
        [req.user._id, req.params.productId]
    );
    if (!rowCount) throw new ApiError(404, "Item not found in cart");

    return res.status(200).json(new ApiResponse(200, {}, "Item removed from cart successfully"));
});