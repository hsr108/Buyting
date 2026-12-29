import { findProducts } from "../../../db/findProducts.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getAllProducts = asyncHandler(async (req, res) => {
    const { page, limit = 10, search, category, status, minPrice, maxPrice, inStock, sort, order } = req.query;
    const data = await findProducts({ page, limit, search, category, status, minPrice, maxPrice, inStock, sort, order });

    return res.status(200).json(new ApiResponse(200, data, "Products retrieved successfully"));
});
