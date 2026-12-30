import { cachedList } from "../../../db/cachedList.js";
import { findProducts } from "../../../db/findProducts.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

// Used by /categories/:id/products and /products/category/:id
export const getCategoryProducts = asyncHandler(async (req, res) => {
    const { rows: [category] } = await pool.query(
        'SELECT id AS "_id", name, description FROM categories WHERE id = $1',
        [req.params.id]
    );
    if (!category) throw new ApiError(404, "Category not found");

    const { page, limit, minPrice, maxPrice, inStock, sort, order } = req.query;
    const filters = { category: category._id, page, limit, minPrice, maxPrice, inStock, sort, order };
    const data = await cachedList(JSON.stringify(filters), () => findProducts(filters));

    return res.status(200).json(
        new ApiResponse(200, { ...data, category }, "Category products retrieved successfully")
    );
});
