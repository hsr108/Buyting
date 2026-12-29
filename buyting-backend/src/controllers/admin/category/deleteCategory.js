import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const deleteCategory = asyncHandler(async (req, res) => {
    try {
        const { rowCount } = await pool.query("DELETE FROM categories WHERE id = $1", [req.params.id]);
        if (!rowCount) throw new ApiError(404, "Category not found");
    } catch (error) {
        // 23503: the database refuses, because a product or a category still points here.
        if (error.code !== "23503") throw error;
        throw new ApiError(400, "This category still has products or child categories. Deleted products count too.");
    }
    return res.status(200).json(new ApiResponse(200, {}, "Category deleted successfully"));
});
