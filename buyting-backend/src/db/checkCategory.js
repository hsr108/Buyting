import { pool } from "./postgres.js";
import { ApiError } from "../utils/ApiError.js";

// Run before saving a category. "id" is empty for a new one.
export const checkCategory = async ({ id = null, name, parentId }) => {
    const sameName = await pool.query(
        "SELECT 1 FROM categories WHERE lower(name) = lower($1) AND id IS DISTINCT FROM $2",
        [name, id]
    );
    if (sameName.rowCount) throw new ApiError(409, "Category with this name already exists");
    if (!id || !parentId) return;

    // Walk up from the new parent. If we meet this category, it would be inside itself.
    const loop = await pool.query(
        `WITH RECURSIVE above AS (
             SELECT id, parent_id FROM categories WHERE id = $1
             UNION
             SELECT c.id, c.parent_id FROM categories c JOIN above ON c.id = above.parent_id
         )
         SELECT 1 FROM above WHERE id = $2`,
        [parentId, id]
    );
    if (loop.rowCount) throw new ApiError(400, "A category cannot be inside itself");
};
