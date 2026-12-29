import { checkCategory } from "../../../db/checkCategory.js";
import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const createCategory = asyncHandler(async (req, res) => {
    const { name, description } = req.body;
    const parentId = req.body.parentCategory || null;
    await checkCategory({ name, parentId });

    const { rows: [category] } = await pool.query(
        `INSERT INTO categories (name, description, parent_id) VALUES ($1, $2, $3)
         RETURNING id AS "_id", name, description, parent_id AS "parentCategory"`,
        [name, description, parentId]
    );
    return res.status(201).json(new ApiResponse(201, category, "Category created successfully"));
});
