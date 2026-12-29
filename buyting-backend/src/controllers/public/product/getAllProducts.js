import { findProducts } from "../../../db/findProducts.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getAllProducts = asyncHandler(async (req, res) => {
    const { page, limit, search, category, minPrice, maxPrice, inStock, sort, order } = req.query;
    const data = await findProducts({ page, limit, search, category, minPrice, maxPrice, inStock, sort, order });
    res.locals.resultCount = data.pagination.total; // for the search log

    return res.status(200).json(new ApiResponse(200, data, "Products retrieved successfully"));
});
