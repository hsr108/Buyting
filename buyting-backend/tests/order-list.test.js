import assert from "node:assert/strict";
import { before, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let ann, bob, mug, first;
const get = (path, { token }) => call("GET", `/user/orders${path}`, { token });
const order = async ({ token, addressId }, quantity) => {
    await addToBag(token, mug, quantity);
    const body = { shippingAddressId: addressId, paymentMethod: "cash_on_delivery" };
    return (await call("POST", "/user/orders", { token, body })).data.order._id;
};

before(async () => {
    await emptyDatabase();
    ann = await createBuyer("ann@example.com");
    bob = await createBuyer("bob@example.com");
    mug = await createProduct({ name: "Mug", pricePaise: 50000, discount: 20, stock: 100 });
});

test("a new user has no orders", async () => {
    const { data } = await get("", ann);
    assert.deepEqual(data.orders, []);
    assert.equal(data.pagination.pages, 0);
});

test("the newest order comes first, and no order shows on two pages", async () => {
    first = await order(ann, 2);
    await order(ann, 1);
    const last = await order(ann, 3);

    const pageOne = (await get("?page=1&limit=2", ann)).data;
    const pageTwo = (await get("?page=2&limit=2", ann)).data;
    assert.equal(pageOne.orders[0]._id, last);
    assert.equal(pageOne.orders[0].total, 1200); // 3 x 400
    assert.equal(pageOne.orders[0].itemCount, 3);
    assert.equal(pageOne.orders[0].canBeCancelled, true);
    assert.equal(pageOne.pagination.pages, 2);
    assert.deepEqual(pageTwo.orders.map(({ _id }) => _id), [first]);
});

test("the details show what was bought and where it goes", async () => {
    const { data } = await get(`/${first}`, ann);
    assert.equal(data.items.length, 1);
    assert.equal(data.items[0].product.name, "Mug");
    assert.equal(data.items[0].price, 400);
    assert.equal(data.items[0].quantity, 2);
    assert.equal(data.shippingAddress.city, "Rishra");
    assert.deepEqual(data.timeline.map(({ status }) => status), ["pending", "confirmed"]);
});

test("an old order keeps its name and price when the product changes or is deleted", async () => {
    await sql("UPDATE products SET name = 'New name', price_paise = 99900, status = 'archived' WHERE id = $1", [mug]);
    const { data } = await get(`/${first}`, ann);
    assert.equal(data.items[0].product.name, "Mug");
    assert.equal(data.items[0].price, 400);
    assert.equal(data.total, 800);
});

test("a shipped order shows more steps and cannot be cancelled", async () => {
    await sql("UPDATE orders SET status = 'shipped' WHERE id = $1", [first]);
    const { data } = await get(`/${first}`, ann);
    assert.equal(data.canBeCancelled, false);
    assert.equal(data.timeline.length, 4);
});

test("one user cannot see the orders of another", async () => {
    assert.equal((await get("", bob)).data.orders.length, 0);
    assert.equal((await get(`/${first}`, bob)).status, 404);
});

test("a wrong id gets 400 and no login gets 401", async () => {
    assert.equal((await get("/abc", ann)).status, 400);
    assert.equal((await get("?page=0", ann)).status, 400);
    assert.equal((await get("", {})).status, 401);
});
