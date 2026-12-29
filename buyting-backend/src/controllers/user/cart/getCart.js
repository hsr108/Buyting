import { pool } from "../../../db/postgres.js";
import { productFields, productTables } from "../../../db/productFields.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const getCart = asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
        `SELECT ${productFields}, item.quantity
         FROM ${productTables}
         JOIN cart_items item ON item.product_id = p.id
         JOIN carts cart ON cart.id = item.cart_id
         WHERE cart.user_id = $1 AND p.status = 'active'
         ORDER BY p.name`,
        [req.user._id]
    );

    const items = rows.map(({ quantity, ...product }) => ({ _id: product._id, product, quantity }));
    const totalItems = items.reduce((sum, { quantity }) => sum + quantity, 0);
    // Add in whole paise, because adding rupees like 0.1 + 0.2 gives small mistakes.
    const totalPaise = items.reduce(
        (sum, { product, quantity }) => sum + Math.round(product.discountedPrice * 100) * quantity,
        0
    );
    const summary = { totalItems, totalPrice: totalPaise / 100 };

    return res.status(200).json(new ApiResponse(200, { items, summary }, "Cart retrieved successfully"));
});