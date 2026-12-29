import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const addToWishlist = asyncHandler(async (req, res) => {
    const { productId } = req.body;

    const { rowCount } = await pool.query(
        "SELECT 1 FROM products WHERE id = $1 AND status = 'active'",
        [productId]
    );
    if (!rowCount) throw new ApiError(404, "Product not found");

    // Already saved? Then there is nothing to do, and that is not an error.
    await pool.query(
        "INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [req.user._id, productId]
    );
    return res.status(200).json(new ApiResponse(200, {}, "Product added to wishlist successfully"));
});