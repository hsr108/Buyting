import { pool } from "../../../db/postgres.js";
import { productFields, productTables } from "../../../db/productFields.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getProductById = asyncHandler(async (req, res) => {
    const { rows: [product] } = await pool.query(
        `SELECT ${productFields} FROM ${productTables} WHERE p.id = $1 AND p.status = 'active'`,
        [req.params.id]
    );
    if (!product) throw new ApiError(404, "Product not found");

    return res.status(200).json(new ApiResponse(200, product, "Product retrieved successfully"));
});
