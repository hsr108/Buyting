import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { before, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { ADDRESS, createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { getStock } from "./helpers/getStock.js";
import { sql } from "./helpers/sql.js";

let ann, bob, mug, key;
const countOrders = async () => (await sql("SELECT count(*)::int AS total FROM orders"))[0].total;
const countBag = async ({ token }) => (await call("GET", "/user/cart", { token })).data.summary.totalItems;
const placeOrder = ({ token, addressId }, changes, key) =>
    call("POST", "/user/orders", {
        token,
        key,
        body: { shippingAddressId: addressId, paymentMethod: "cash_on_delivery", ...changes }
    });

before(async () => {
    await emptyDatabase();
    ann = await createBuyer("ann@example.com");
    bob = await createBuyer("bob@example.com");
    mug = await createProduct({ name: "Mug", pricePaise: 50000, discount: 20, stock: 10 });
    key = await createProduct({ name: "Key ring", pricePaise: 1999, discount: 15, stock: 3 });
});

test("an empty bag cannot be ordered", async () => {
    assert.equal((await placeOrder(ann)).status, 400);
    assert.equal(await countOrders(), 0);
});

test("wrong orders are refused and change nothing", async () => {
    await addToBag(ann.token, mug, 2);
    await addToBag(ann.token, key, 3);
    const { data: far } = await call("POST", "/user/addresses", {
        token: ann.token, body: { ...ADDRESS, postalCode: "411001", isDefault: false }
    });

    assert.equal((await placeOrder(ann, { paymentMethod: "upi" })).status, 400);
    assert.equal((await placeOrder(ann, { shippingAddressId: "abc" })).status, 400);
    assert.equal((await placeOrder(ann, { shippingAddressId: far._id })).status, 400);
    assert.equal((await placeOrder(ann, { shippingAddressId: bob.addressId })).status, 404);
    assert.equal(await getStock(mug), 10);
    assert.equal(await countBag(ann), 5);
});

test("an order saves the total, takes the stock and empties the bag", async () => {
    const { status, data } = await placeOrder(ann);
    assert.equal(status, 201);
    assert.equal(data.order.total, 850.97); // 2 x 400 + 3 x 16.99
    assert.equal(data.order.status, "confirmed");
    assert.equal(await getStock(mug), 8);
    assert.equal(await getStock(key), 0);
    assert.equal(await countBag(ann), 0);
});

test("changing the address later does not change the order", async () => {
    await call("PUT", `/user/addresses/${ann.addressId}`, { token: ann.token, body: { ...ADDRESS, city: "Pune" } });
    const [{ city }] = await sql("SELECT shipping_address->>'city' AS city FROM orders");
    assert.equal(city, "Rishra");
});

test("if one product is short, the whole order is undone", async () => {
    const vase = await createProduct({ name: "Vase", stock: 5 });
    await addToBag(ann.token, mug, 4);
    await addToBag(ann.token, vase, 2);
    await sql("UPDATE products SET stock = 1 WHERE id = $1", [vase]);

    const { status, message } = await placeOrder(ann);
    assert.equal(status, 409);
    assert.match(message, /Vase/);
    assert.equal(await getStock(mug), 8);
    assert.equal(await countBag(ann), 6);
    assert.equal(await countOrders(), 1);

    await call("DELETE", `/user/cart/${vase}`, { token: ann.token });
});

test("3 clicks at once make one order", async () => {
    const results = await Promise.all([placeOrder(ann), placeOrder(ann), placeOrder(ann)]);
    assert.equal(results.filter(({ status }) => status === 201).length, 1);
    assert.equal(await getStock(mug), 4);
    assert.equal(await countOrders(), 2);
});

test("20 requests with the same key make one order, and all get it back", async () => {
    await addToBag(ann.token, mug, 1);
    const key = randomUUID();
    const results = await Promise.all(Array.from({ length: 20 }, () => placeOrder(ann, {}, key)));
    assert.deepEqual([...new Set(results.map(({ status }) => status))], [201]);
    assert.equal(new Set(results.map(({ data }) => data.order._id)).size, 1);
    assert.equal(results[0].data.order.total, 400);
    assert.equal(results[19].data.order.total, 400);
    assert.equal(await getStock(mug), 3);
    assert.equal(await countOrders(), 3);

    // The answer was lost and the customer already put something new in the bag. It stays there.
    await addToBag(ann.token, mug, 1);
    const again = await placeOrder(ann, {}, key);
    assert.equal(again.data.order._id, results[0].data.order._id);
    assert.equal(await countBag(ann), 1);
    assert.equal(await countOrders(), 3);
});

test("a failed order does not use up its key", async () => {
    const key = randomUUID();
    await sql("UPDATE products SET stock = 0 WHERE id = $1", [mug]);
    assert.equal((await placeOrder(ann, {}, key)).status, 409);
    await sql("UPDATE products SET stock = 3 WHERE id = $1", [mug]);
    assert.equal((await placeOrder(ann, {}, key)).status, 201);
    assert.equal(await countOrders(), 4);
});

test("two customers with the same key get their own orders", async () => {
    const key = randomUUID();
    await addToBag(ann.token, mug, 1);
    await addToBag(bob.token, mug, 1);
    const [first, second] = [await placeOrder(ann, {}, key), await placeOrder(bob, {}, key)];
    assert.equal(second.status, 201);
    assert.notEqual(first.data.order._id, second.data.order._id);
});

test("an order without a good key is refused", async () => {
    assert.equal((await placeOrder(ann, {}, "")).status, 400);
    assert.equal((await placeOrder(ann, {}, "abc")).status, 400);
});
