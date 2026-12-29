import { pool } from "../../../db/postgres.js";
import { productFields, productTables } from "../../../db/productFields.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getFeaturedProducts = asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
        `SELECT ${productFields} FROM ${productTables}
         WHERE p.status = 'active' AND p.stock > 0
         ORDER BY p.is_featured DESC, p.average_rating DESC, p.view_count DESC, p.created_at DESC
         LIMIT $1`,
        [req.query.limit ?? 8]
    );
    return res.status(200).json(new ApiResponse(200, rows, "Featured products retrieved successfully"));
});
