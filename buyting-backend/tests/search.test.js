import assert from "node:assert/strict";
import { before, test } from "node:test";
import { call } from "./helpers/call.js";
import { createProduct } from "./helpers/createProduct.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

const list = async (query) => (await call("GET", `/public/products?${new URLSearchParams(query)}`)).data;
const names = async (query) => (await list(query)).products.map(({ name }) => name);

before(async () => {
    await emptyDatabase();
    await createProduct({ name: "Red Mug", pricePaise: 50000, discount: 20 });
    await createProduct({ name: "blue 100% cup", pricePaise: 10000, stock: 0 });
    await createProduct({ name: "Ann's (big) vase", pricePaise: 90000 });
    for (let i = 0; i < 12; i++) await createProduct({ name: `Pen ${i}`, pricePaise: 5000 });
    // Same time for all pens, so the order must be decided by something else.
    await sql("UPDATE products SET created_at = now() WHERE name LIKE 'Pen%'");
});

test("no product shows on two pages", async () => {
    const pages = await Promise.all([1, 2, 3].map((page) => names({ page, limit: 5 })));
    assert.equal(new Set(pages.flat()).size, 15);
});

test("sorting by price and by name", async () => {
    assert.equal((await names({ sort: "price", order: "desc" }))[0], "Ann's (big) vase");
    assert.equal((await names({ sort: "name", order: "asc" }))[1], "blue 100% cup");
});

test("the price filter uses the price after the discount", async () => {
    assert.deepEqual(await names({ minPrice: 390, maxPrice: 410 }), ["Red Mug"]);
});

test("the stock filter hides sold-out products", async () => {
    assert.ok(!(await names({ inStock: "true", limit: 50 })).includes("blue 100% cup"));
});

for (const [text, expected] of [["RED MUG", "Red Mug"], ["100%", "blue 100% cup"], ["(big", "Ann's (big) vase"], ["ann's", "Ann's (big) vase"]]) {
    test(`searching "${text}" finds ${expected}`, async () => {
        assert.ok((await names({ search: text })).includes(expected));
    });
}

test("part of a word is enough, and special signs are only text", async () => {
    assert.deepEqual(await names({ search: "vas" }), ["Ann's (big) vase"]);
    for (const search of ["_", "\\", "r%g"]) assert.deepEqual(await names({ search }), []);
});

test("SQL typed in the search box is only text", async () => {
    assert.deepEqual(await names({ search: "'; DROP TABLE products; --" }), []);
    assert.equal((await list({})).pagination.total, 15);
});

test("suggestions work", async () => {
    const { data } = await call("GET", "/public/search/suggestions?q=mug");
    assert.ok(data.some(({ type }) => type === "Product"));
});
