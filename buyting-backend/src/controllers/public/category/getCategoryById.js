import { categoryFields, categoryTables, productCount } from "../../../db/categoryFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getCategoryById = asyncHandler(async (req, res) => {
    const { rows: [category] } = await pool.query(
        `SELECT ${categoryFields}, ${productCount} FROM ${categoryTables} WHERE c.id = $1`,
        [req.params.id]
    );
    if (!category) throw new ApiError(404, "Category not found");

    const { rows: children } = await pool.query(
        'SELECT id AS "_id", name FROM categories WHERE parent_id = $1 ORDER BY name',
        [req.params.id]
    );
    return res.status(200).json(
        new ApiResponse(200, { ...category, children }, "Category retrieved successfully")
    );
});
