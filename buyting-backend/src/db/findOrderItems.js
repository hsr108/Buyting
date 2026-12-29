import { pool } from "./postgres.js";

// Name and price come from the order, so they stay the same when the product changes.
export const findOrderItems = async (orderId) => {
    const { rows } = await pool.query(
        `SELECT json_build_object('_id', p.id, 'name', item.product_name, 'images', p.images) AS product,
                item.quantity, (item.unit_price_paise / 100.0)::float8 AS price
         FROM order_items item JOIN products p ON p.id = item.product_id
         WHERE item.order_id = $1
         ORDER BY item.product_name`,
        [orderId]
    );
    return rows;
};