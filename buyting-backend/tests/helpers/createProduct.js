import { sql } from "./sql.js";

// Adds a product straight to the test database and returns its id. The price is in paise.
export const createProduct = async ({ name, pricePaise = 10000, discount = 0, stock = 10 }) => {
    await sql("INSERT INTO categories (name) SELECT 'Test' WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Test')");
    const [{ id }] = await sql(
        `INSERT INTO products (category_id, name, description, price_paise, discount_percent, stock)
         SELECT id, $1, 'Test product', $2, $3, $4 FROM categories WHERE name = 'Test' RETURNING id`,
        [name, pricePaise, discount, stock]
    );
    return id;
};
