import { categoryFields, categoryTables } from "../../../db/categoryFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getAllCategories = asyncHandler(async (req, res) => {
    const { rows } = await pool.query(`SELECT ${categoryFields} FROM ${categoryTables} ORDER BY c.name`);
    return res.status(200).json(new ApiResponse(200, rows, "Categories retrieved successfully"));
});
