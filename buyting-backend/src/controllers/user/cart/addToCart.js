import { withTransaction } from "../../../db/withTransaction.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const addToCart = asyncHandler(async (req, res) => {
    const { productId, quantity } = req.body;

    await withTransaction(async (client) => {
        const { rows: [product] } = await client.query(
            "SELECT stock FROM products WHERE id = $1 AND status = 'active'",
            [productId]
        );
        if (!product) throw new ApiError(404, "Product not found");

        // Make the cart the first time. After that, use the same one.
        const { rows: [cart] } = await client.query(
            `INSERT INTO carts (user_id) VALUES ($1)
             ON CONFLICT (user_id) DO UPDATE SET updated_at = now()
             RETURNING id`,
            [req.user._id]
        );

        // Already in the cart? Then add to the old quantity.
        const { rows: [item] } = await client.query(
            `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)
             ON CONFLICT (cart_id, product_id)
             DO UPDATE SET quantity = cart_items.quantity + excluded.quantity
             RETURNING quantity`,
            [cart.id, productId, quantity]
        );

                // This error undoes the change above.
        if (item.quantity > product.stock) {
            const inBag = item.quantity - quantity;
            throw new ApiError(
                400,
                inBag
                    ? `You already have ${inBag} in your bag, and we don't have enough to add ${quantity} more.`
                    : "Sorry, we don't have that many right now. Please choose a smaller quantity."
            );
        }
    });

    return res.status(200).json(new ApiResponse(200, {}, "Item added to cart successfully"));
});