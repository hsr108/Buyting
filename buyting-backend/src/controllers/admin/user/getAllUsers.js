import { pool } from "../../../db/postgres.js";
import { userFields } from "../../../db/userFields.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

// Closed accounts are hidden. An empty search matches everyone.
const MATCH = `NOT starts_with(email, 'deleted_' || id || '_')
    AND strpos(lower(name || ' ' || email), lower($1)) > 0`;

export const getAllUsers = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";

    const { rows: [{ total }] } = await pool.query(
        `SELECT count(*)::int AS total FROM users WHERE ${MATCH}`,
        [search]
    );
    const { rows: users } = await pool.query(
        `SELECT ${userFields} FROM users WHERE ${MATCH}
         ORDER BY created_at DESC, id DESC
         LIMIT $2 OFFSET $3`,
        [search, limit, (page - 1) * limit]
    );

    const pagination = { total, page, limit, pages: Math.ceil(total / limit) };
    return res.status(200).json(new ApiResponse(200, { users, pagination }, "Users retrieved successfully"));
});
