import { pool } from "../../../db/postgres.js";
import { productFields, productTables } from "../../../db/productFields.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getRelatedProducts = asyncHandler(async (req, res) => {
    const { rows: [current] } = await pool.query(
        "SELECT category_id, price_paise FROM products WHERE id = $1 AND status = 'active'",
        [req.params.id]
    );
    if (!current) throw new ApiError(404, "Product not found");

    // Same category. Products with a similar price come first.
    const { rows } = await pool.query(
        `SELECT ${productFields} FROM ${productTables}
         WHERE p.status = 'active' AND p.stock > 0 AND p.category_id = $1 AND p.id <> $2
         ORDER BY (p.price_paise BETWEEN $3::int * 0.5 AND $3::int * 1.5) DESC,
                  p.average_rating DESC, p.view_count DESC
         LIMIT $4`,
        [current.category_id, req.params.id, current.price_paise, req.query.limit ?? 6]
    );
    return res.status(200).json(new ApiResponse(200, rows, "Related products retrieved successfully"));
});
