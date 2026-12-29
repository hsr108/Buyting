import assert from "node:assert/strict";
import { before, test } from "node:test";
import { call } from "./helpers/call.js";
import { createProduct } from "./helpers/createProduct.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let ann, bob, mug, pen;
const save = (productId, token = ann) => call("POST", "/user/wishlist", { token, body: { productId } });
const remove = (productId, token = ann) => call("DELETE", `/user/wishlist/${productId}`, { token });
const getItems = async (token = ann) => (await call("GET", "/user/wishlist", { token })).data.items;
const names = async (token) => (await getItems(token)).map(({ name }) => name);

before(async () => {
    await emptyDatabase();
    ann = await createUser("ann@example.com");
    bob = await createUser("bob@example.com");
    mug = await createProduct({ name: "Mug", pricePaise: 50000, discount: 20 });
    pen = await createProduct({ name: "Pen" });
});

test("saved products show the newest first, with the price to pay", async () => {
    assert.deepEqual(await getItems(), []);
    assert.equal((await save(mug)).status, 200);
    assert.equal((await save(pen)).status, 200);
    assert.deepEqual(await names(), ["Pen", "Mug"]);
    assert.equal((await getItems())[1].discountedPrice, 400);
});

test("10 clicks at once save the product only once", async () => {
    const results = await Promise.all(Array.from({ length: 10 }, () => save(mug, bob)));
    assert.ok(results.every(({ status }) => status === 200));
    assert.deepEqual(await names(bob), ["Mug"]);
});

test("removing changes only my own wishlist", async () => {
    assert.equal((await remove(mug, bob)).status, 200);
    assert.equal((await remove(mug, bob)).status, 200); // a second click is fine
    assert.deepEqual(await names(bob), []);
    assert.deepEqual(await names(), ["Pen", "Mug"]);
});

test("a deleted product is hidden and cannot be saved", async () => {
    await sql("UPDATE products SET status = 'archived' WHERE id = $1", [pen]);
    assert.deepEqual(await names(), ["Mug"]);
    assert.equal((await save(pen)).status, 404);
});

test("a wrong id gets 400 and no login gets 401", async () => {
    assert.equal((await save("abc")).status, 400);
    assert.equal((await remove("abc")).status, 400);
    assert.equal((await call("GET", "/user/wishlist")).status, 401);
});
