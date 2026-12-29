import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getProductReviews = asyncHandler(async (req, res) => {
    const { productId, limit = 20 } = req.query;

    // Only the name of the writer is sent, never the email or phone.
    const { rows: reviews } = await pool.query(
        `SELECT r.id AS "_id", r.rating, r.comment, r.created_at AS "createdAt",
                json_build_object('name', u.name) AS "userId"
         FROM reviews r JOIN users u ON u.id = r.user_id
         WHERE r.product_id = $1
         ORDER BY r.created_at DESC, r.id DESC
         LIMIT $2`,
        [productId, limit]
    );
    return res.status(200).json(new ApiResponse(200, { reviews }, "Reviews retrieved successfully"));
});