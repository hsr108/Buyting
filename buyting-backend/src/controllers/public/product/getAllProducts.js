import { cachedList } from "../../../db/cachedList.js";
import { findProducts } from "../../../db/findProducts.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getAllProducts = asyncHandler(async (req, res) => {
    const { page, limit, search, category, minPrice, maxPrice, inStock, sort, order } = req.query;
    const filters = { page, limit, search, category, minPrice, maxPrice, inStock, sort, order };
    // Searches are different almost every time, so keeping them would only fill Redis.
    const data = search
        ? await findProducts(filters)
        : await cachedList(JSON.stringify(filters), () => findProducts(filters));
    res.locals.resultCount = data.pagination.total; // for the search log

    return res.status(200).json(new ApiResponse(200, data, "Products retrieved successfully"));
});
