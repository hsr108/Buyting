import { findProducts } from "../../../db/findProducts.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const searchProducts = asyncHandler(async (req, res) => {
    const { q, suggestions, page, limit, category, minPrice, maxPrice, inStock, sort, order } = req.query;

    if (suggestions === "true") {
        const { products } = await findProducts({ search: q, limit: 5 });
        const names = [...new Set(products.map(({ name }) => name))];
        return res.status(200).json(new ApiResponse(200, names, "Search suggestions retrieved"));
    }

    const data = await findProducts({ search: q, page, limit, category, minPrice, maxPrice, inStock, sort, order });
    return res.status(200).json(
        new ApiResponse(200, { ...data, searchQuery: q }, "Search results retrieved successfully")
    );
});
