import { categoryFields, categoryTables, productCount } from "../../../db/categoryFields.js";
import { containsAny } from "../../../db/containsAny.js";
import { pool } from "../../../db/postgres.js";
import { productFields, productTables } from "../../../db/productFields.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { expandSearch } from "../../../utils/expandSearch.js";

export const globalSearch = asyncHandler(async (req, res) => {
    const { q, type = "all" } = req.query;
    const words = [expandSearch(q)];
    const data = {};

    if (type !== "categories") {
        const { rows } = await pool.query(
            `SELECT ${productFields}, 'product' AS type FROM ${productTables}
             WHERE p.status = 'active' AND ${containsAny("concat_ws(' ', p.name, p.description, p.features)")}
             LIMIT 10`,
            words
        );
        data.products = rows;
    }
    if (type !== "products") {
        const { rows } = await pool.query(
            `SELECT ${categoryFields}, ${productCount}, 'category' AS type FROM ${categoryTables}
             WHERE ${containsAny("concat_ws(' ', c.name, c.description)")} LIMIT 5`,
            words
        );
        data.categories = rows;
    }

    const products = data.products?.length ?? 0;
    const categories = data.categories?.length ?? 0;
    return res.status(200).json(new ApiResponse(
        200,
        { ...data, totalResults: { products, categories, total: products + categories }, searchQuery: q },
        "Global search results retrieved successfully"
    ));
});
