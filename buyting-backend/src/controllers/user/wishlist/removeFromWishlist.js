import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const removeFromWishlist = asyncHandler(async (req, res) => {
    // Already removed? Then the user has what they want, and that is not an error.
    await pool.query(
        "DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2",
        [req.user._id, req.params.productId]
    );
    return res.status(200).json(new ApiResponse(200, {}, "Product removed from wishlist successfully"));
});