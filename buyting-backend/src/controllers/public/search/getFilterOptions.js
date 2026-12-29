import { productCount } from "../../../db/categoryFields.js";
import { pool } from "../../../db/postgres.js";
import { finalPaise } from "../../../db/productFields.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getFilterOptions = asyncHandler(async (req, res) => {
    const { rows: [priceRange] } = await pool.query(
        `SELECT COALESCE(min(${finalPaise}) / 100, 0)::float8 AS "minPrice",
                COALESCE(max(${finalPaise}) / 100, 1000)::float8 AS "maxPrice"
         FROM products p
         WHERE p.status = 'active' AND ($1::uuid IS NULL OR p.category_id = $1)`,
        [req.query.category]
    );
    const { rows } = await pool.query(`SELECT c.id AS "_id", c.name, ${productCount} FROM categories c ORDER BY c.name`);
    const categories = rows.filter((row) => row.productCount);

    return res.status(200).json(
        new ApiResponse(200, { priceRange, categories }, "Filter options retrieved successfully")
    );
});
