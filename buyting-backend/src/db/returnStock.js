// Puts the products of one order back in stock. Call it inside a transaction.
export const returnStock = async (client, orderId) => {
    // Same product order as placeOrder, so the two never wait for each other.
    const { rows: items } = await client.query(
        "SELECT product_id, quantity FROM order_items WHERE order_id = $1 ORDER BY product_id",
        [orderId]
    );
    for (const { product_id: productId, quantity } of items) {
        await client.query("UPDATE products SET stock = stock + $1 WHERE id = $2", [quantity, productId]);
    }
};