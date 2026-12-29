import { checkCategory } from "../../../db/checkCategory.js";
import { forgetLists } from "../../../db/forgetLists.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const updateCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;
    const parentId = req.body.parentCategory || null;
    await checkCategory({ id, name, parentId });

    const { rows: [category] } = await pool.query(
        `UPDATE categories SET name = $2, description = $3, parent_id = $4, updated_at = now()
         WHERE id = $1
         RETURNING id AS "_id", name, description, parent_id AS "parentCategory"`,
        [id, name, description, parentId]
    );
    if (!category) throw new ApiError(404, "Category not found");

    await forgetLists();
    return res.status(200).json(new ApiResponse(200, category, "Category updated successfully"));
});
