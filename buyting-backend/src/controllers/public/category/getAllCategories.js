import { categoryFields, categoryTables, productCount } from "../../../db/categoryFields.js";
import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

const buildTree = (categories, parentId) =>
    categories
        .filter(({ parentCategory }) => parentCategory?._id === parentId)
        .map((category) => ({ ...category, children: buildTree(categories, category._id) }));

export const getAllCategories = asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
        `SELECT ${categoryFields}, ${productCount} FROM ${categoryTables} ORDER BY c.name`
    );
    const shown = req.query.includeEmpty === "false" ? rows.filter((row) => row.productCount) : rows;
    const categories = req.query.parentOnly === "true"
        ? shown.filter((row) => !row.parentCategory)
        : buildTree(shown);

    return res.status(200).json(new ApiResponse(200, categories, "Categories retrieved successfully"));
});
