import { containsAny } from "../../../db/containsAny.js";
import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { expandSearch } from "../../../utils/expandSearch.js";

export const getSearchSuggestions = asyncHandler(async (req, res) => {
    const words = [expandSearch(req.query.q)];
    const [products, categories] = await Promise.all([
        pool.query(
            `SELECT DISTINCT 'Product' AS type, name, name AS value FROM products
             WHERE status = 'active' AND ${containsAny("name")} LIMIT 5`,
            words
        ),
        pool.query(
            `SELECT 'Category' AS type, name, name AS value FROM categories WHERE ${containsAny("name")} LIMIT 3`,
            words
        )
    ]);

    // One entry per name, even when a product and a category share it
    const byName = new Map([...products.rows, ...categories.rows].map((row) => [row.name, row]));
    return res.status(200).json(
        new ApiResponse(200, [...byName.values()], "Search suggestions retrieved successfully")
    );
});
