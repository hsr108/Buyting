import assert from "node:assert/strict";
import { before, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { createProduct } from "./helpers/createProduct.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let ann, bob, mug, key;
const getBag = async (token) => (await call("GET", "/user/cart", { token })).data;
const quantityOf = async (token, id) => (await getBag(token)).items.find((item) => item._id === id)?.quantity;
const change = (token, id, quantity) => call("PATCH", `/user/cart/${id}`, { token, body: { quantity } });

before(async () => {
    await emptyDatabase();
    ann = await createUser("ann@example.com");
    bob = await createUser("bob@example.com");
    mug = await createProduct({ name: "Mug", pricePaise: 50000, discount: 20, stock: 10 });
    key = await createProduct({ name: "Key ring", pricePaise: 1999, discount: 15, stock: 3 });
});

test("a new bag is empty", async () => {
    assert.deepEqual(await getBag(ann), { items: [], summary: { totalItems: 0, totalPrice: 0 } });
});

test("adding the same product twice keeps one row", async () => {
    await addToBag(ann, mug, 2);
    await addToBag(ann, mug, 3);
    const { items, summary } = await getBag(ann);
    assert.equal(items.length, 1);
    assert.equal(items[0].quantity, 5);
    assert.equal(summary.totalPrice, 2000); // 5 x 400
});

test("more than the stock is refused, and the bag does not change", async () => {
    const result = await addToBag(ann, mug, 6);
    assert.equal(result.status, 400);
    assert.match(result.message, /already have 5/);
    assert.equal(await quantityOf(ann, mug), 5);
});

test("with an empty bag, the message does not talk about the bag", async () => {
    const result = await addToBag(bob, mug, 11);
    assert.equal(result.status, 400);
    assert.doesNotMatch(result.message, /already/);
});

test("the total is exact with paise", async () => {
    await addToBag(ann, key, 3);
    assert.equal((await getBag(ann)).summary.totalPrice, 2050.97);
});

test("10 clicks at once never go above the stock", async () => {
    const results = await Promise.all(Array.from({ length: 10 }, () => addToBag(ann, mug, 1)));
    assert.equal(results.filter(({ status }) => status === 200).length, 5);
    assert.equal(await quantityOf(ann, mug), 10);
});

test("5 first clicks at once make one bag", async () => {
    await Promise.all(Array.from({ length: 5 }, () => addToBag(bob, key, 1)));
    assert.equal(await quantityOf(bob, key), 3);
});

test("the quantity can change, but not to zero or above the stock", async () => {
    assert.equal((await change(ann, mug, 4)).status, 200);
    assert.equal((await change(ann, mug, 11)).status, 400);
    assert.equal((await change(ann, mug, 0)).status, 400);
    assert.equal(await quantityOf(ann, mug), 4);
});

test("one user cannot change the bag of another", async () => {
    assert.equal((await change(bob, mug, 1)).status, 404);
    assert.equal((await call("DELETE", `/user/cart/${mug}`, { token: bob })).status, 404);
    assert.equal(await quantityOf(ann, mug), 4);
});

test("a deleted product is hidden and cannot be added", async () => {
    await sql("UPDATE products SET status = 'archived' WHERE id = $1", [key]);
    assert.equal(await quantityOf(ann, key), undefined);
    assert.equal((await addToBag(ann, key, 1)).status, 404);
});

test("a product can be removed", async () => {
    assert.equal((await call("DELETE", `/user/cart/${mug}`, { token: ann })).status, 200);
    assert.equal((await getBag(ann)).items.length, 0);
});

test("a wrong id gets 400 and no login gets 401", async () => {
    assert.equal((await addToBag(ann, "abc", 1)).status, 400);
    assert.equal((await call("GET", "/user/cart")).status, 401);
});
