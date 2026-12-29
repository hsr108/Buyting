import { categoryFields, categoryTables } from "../../../db/categoryFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getCategoryById = asyncHandler(async (req, res) => {
    const { rows: [category] } = await pool.query(
        `SELECT ${categoryFields} FROM ${categoryTables} WHERE c.id = $1`,
        [req.params.id]
    );
    if (!category) throw new ApiError(404, "Category not found");

    return res.status(200).json(new ApiResponse(200, category, "Category retrieved successfully"));
});
