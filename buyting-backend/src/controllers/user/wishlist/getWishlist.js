import { pool } from "../../../db/postgres.js";
import { productFields, productTables } from "../../../db/productFields.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getWishlist = asyncHandler(async (req, res) => {
    const { rows: items } = await pool.query(
        `SELECT ${productFields}
         FROM ${productTables}
         JOIN wishlist_items saved ON saved.product_id = p.id
         WHERE saved.user_id = $1 AND p.status = 'active'
         ORDER BY saved.created_at DESC, p.id`,
        [req.user._id]
    );
    return res.status(200).json(new ApiResponse(200, { items }, "Wishlist retrieved successfully"));
});