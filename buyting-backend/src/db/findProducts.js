import { pool } from "./postgres.js";
import { finalPaise, productFields, productTables } from "./productFields.js";

// Only these can reach ORDER BY. Text from the address bar is never put into the SQL.
const sortColumns = new Map([
    ["newest", "p.created_at"],
    ["price", finalPaise],
    ["name", "lower(p.name)"],
    ["rating", "p.average_rating"],
    ["popularity", "p.view_count"]
]);

// One page of products. The shop, the search and the admin list all use it.
export const findProducts = async ({
    page = 1, limit = 12, search, category, minPrice, maxPrice, inStock,
    sort, order, status = "active"
}) => {
    const values = [];
    const add = (value) => `$${values.push(value)}`; // saves the value, returns "$1", "$2"...

    const rules = [`p.status = ${add(status)}`];
    if (search) {
        // Written exactly like the index in db/03-indexes.sql, or PostgreSQL reads every product.
        const text = search.replace(/[\\%_]/g, "\\$&"); // these three have a special meaning in ILIKE
        rules.push(`(p.name || ' ' || p.description || ' ' || p.features::text) ILIKE ${add(`%${text}%`)}`);
    }
    if (category) rules.push(`p.category_id = ${add(category)}`);
    if (minPrice) rules.push(`${finalPaise} >= ${add(Math.round(minPrice * 100))}`);
    if (maxPrice) rules.push(`${finalPaise} <= ${add(Math.round(maxPrice * 100))}`);
    if (inStock) rules.push(inStock === "true" ? "p.stock > 0" : "p.stock = 0");
    const where = rules.join(" AND ");

    const { rows: [{ total }] } = await pool.query(
        `SELECT count(*)::int AS total FROM products p WHERE ${where}`,
        values
    );

    const column = sortColumns.get(sort) ?? "p.created_at";
    const direction = order === "asc" ? "ASC" : "DESC";
    // p.id decides between equal rows, so no product shows on two pages.
    const { rows: products } = await pool.query(
        `SELECT ${productFields} FROM ${productTables} WHERE ${where}
         ORDER BY ${column} ${direction}, p.id
         LIMIT ${add(Number(limit))} OFFSET ${add((page - 1) * limit)}`,
        values
    );

    const pages = Math.ceil(total / limit);
    return {
        products,
        pagination: { total, page: Number(page), limit: Number(limit), pages, hasNext: page < pages, hasPrev: page > 1 }
    };
};
