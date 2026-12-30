import { forgetLists } from "../../../db/forgetLists.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const deleteProduct = asyncHandler(async (req, res) => {
    // Old orders point to this product, so it is hidden, not removed.
    const { rowCount } = await pool.query(
        "UPDATE products SET status = 'archived', updated_at = now() WHERE id = $1 AND status = 'active'",
        [req.params.id]
    );
    if (!rowCount) throw new ApiError(404, "Product not found");

    await forgetLists();
    return res.status(200).json(new ApiResponse(200, {}, "Product deleted successfully"));
});
