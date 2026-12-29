import { sql } from "./sql.js";

export const getStock = async (productId) =>
    (await sql("SELECT stock FROM products WHERE id = $1", [productId]))[0].stock;
