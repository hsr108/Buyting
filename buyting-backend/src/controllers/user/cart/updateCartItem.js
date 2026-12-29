import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const updateCartItem = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const { quantity } = req.body;

    const { rows: [product] } = await pool.query(
        "SELECT stock FROM products WHERE id = $1 AND status = 'active'",
        [productId]
    );
    if (!product) throw new ApiError(404, "Product not found");
        if (quantity > product.stock) {
        throw new ApiError(400, "Sorry, we don't have that many right now. Please choose a smaller quantity.");
    }

    const { rowCount } = await pool.query(
        `UPDATE cart_items SET quantity = $3
         WHERE product_id = $2 AND cart_id = (SELECT id FROM carts WHERE user_id = $1)`,
        [req.user._id, productId, quantity]
    );
    if (!rowCount) throw new ApiError(404, "Item not found in cart");

    return res.status(200).json(new ApiResponse(200, {}, "Cart item updated successfully"));
});