import { randomBytes } from "node:crypto";
import { ApiError } from "../utils/ApiError.js";
import { finalPaise } from "./productFields.js";
import { withTransaction } from "./withTransaction.js";

const newOrderNumber = () => `ORD${Date.now()}${randomBytes(3).toString("hex").toUpperCase()}`;

const orderFields = `id AS "_id", order_number AS "orderNumber", status, (total_paise / 100.0)::float8 AS total`;

// Saves the order, empties the bag and takes the stock. All of it happens, or none of it.
export const placeOrder = ({ userId, key, address, paymentMethod, status }) =>
    withTransaction(async (client) => {
        const { rows: [order] } = await client.query(
            `INSERT INTO orders (user_id, idempotency_key, order_number, status, payment_method, shipping_address)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (user_id, idempotency_key) DO NOTHING
             RETURNING id`,
            [userId, key, newOrderNumber(), status, paymentMethod, address]
        );
        // The key was used before: the shop sent the same order again. Return the first one.
        if (!order) {
            const { rows: [first] } = await client.query(
                `SELECT ${orderFields} FROM orders WHERE user_id = $1 AND idempotency_key = $2`,
                [userId, key]
            );
            return first;
        }

        // Empty the bag and read it in one step, so two clicks cannot buy the same bag twice.
        const { rows: items } = await client.query(
            `DELETE FROM cart_items item
             USING carts cart, products p
             WHERE cart.id = item.cart_id AND p.id = item.product_id
               AND cart.user_id = $1 AND p.status = 'active'
             RETURNING item.product_id, item.quantity, p.name`,
            [userId]
        );
        if (!items.length) throw new ApiError(400, "Your bag is empty");

        // Everyone locks products in the same order, so two orders never wait for each other.
        items.sort((a, b) => (a.product_id < b.product_id ? -1 : 1));

        let total = 0;
        for (const { product_id: productId, quantity, name } of items) {
            // Check and take the stock in one step.
            const { rows: [product] } = await client.query(
                `UPDATE products p SET stock = stock - $1
                 WHERE p.id = $2 AND p.stock >= $1 AND p.status = 'active'
                 RETURNING p.name, ${finalPaise}::int AS price`,
                [quantity, productId]
            );
            if (!product) {
                throw new ApiError(409, `Sorry, we don't have enough of "${name}" right now. Please change your bag.`);
            }

            await client.query(
                `INSERT INTO order_items (order_id, product_id, product_name, unit_price_paise, quantity)
                 VALUES ($1, $2, $3, $4, $5)`,
                [order.id, productId, product.name, product.price, quantity]
            );
            total += product.price * quantity;
        }

        const { rows: [saved] } = await client.query(
            `UPDATE orders SET total_paise = $1 WHERE id = $2 RETURNING ${orderFields}`,
            [total, order.id]
        );
        return saved;
    });