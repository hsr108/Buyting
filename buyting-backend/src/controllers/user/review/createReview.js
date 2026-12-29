import { withTransaction } from "../../../db/withTransaction.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const createReview = asyncHandler(async (req, res) => {
    const { productId, rating, comment } = req.body;

    await withTransaction(async (client) => {
        // Lock the product, so two reviews at the same time both count in the average.
        const { rowCount: found } = await client.query(
            "SELECT 1 FROM products WHERE id = $1 AND status = 'active' FOR UPDATE",
            [productId]
        );
        if (!found) throw new ApiError(404, "Product not found");

        const { rowCount: saved } = await client.query(
            `INSERT INTO reviews (user_id, product_id, rating, comment) VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, product_id) DO NOTHING`,
            [req.user._id, productId, rating, comment]
        );
        if (!saved) throw new ApiError(409, "You have already reviewed this product");

        // Keep the average on the product, so lists and sorting do not count reviews every time.
        await client.query(
            `UPDATE products SET (average_rating, review_count) =
                 (SELECT round(avg(rating), 1), count(*) FROM reviews WHERE product_id = $1)
             WHERE id = $1`,
            [productId]
        );
    });

    return res.status(201).json(new ApiResponse(201, {}, "Review created successfully"));
});