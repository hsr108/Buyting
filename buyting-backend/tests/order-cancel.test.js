import assert from "node:assert/strict";
import { before, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { getStock } from "./helpers/getStock.js";
import { sql } from "./helpers/sql.js";

let ann, bob, mug, pen;
const cancel = (id, { token }, reason) => call("PATCH", `/user/orders/${id}/cancel`, { token, body: { reason } });
const placeOrder = async ({ token, addressId }) => {
    const body = { shippingAddressId: addressId, paymentMethod: "cash_on_delivery" };
    return (await call("POST", "/user/orders", { token, body })).data.order._id;
};
const orderMugs = async (buyer, quantity) => {
    await addToBag(buyer.token, mug, quantity);
    return placeOrder(buyer);
};

before(async () => {
    await emptyDatabase();
    ann = await createBuyer("ann@example.com");
    bob = await createBuyer("bob@example.com");
    mug = await createProduct({ name: "Mug", stock: 10 });
    pen = await createProduct({ name: "Pen", stock: 500 });
});

test("cancelling returns the stock of every product", async () => {
    await addToBag(ann.token, pen, 5);
    const id = await orderMugs(ann, 4);
    assert.equal(await getStock(mug), 6);

    assert.equal((await cancel(id, ann, "Wrong colour")).status, 200);
    assert.equal(await getStock(mug), 10);
    assert.equal(await getStock(pen), 500);

    const { data } = await call("GET", `/user/orders/${id}`, { token: ann.token });
    assert.equal(data.status, "cancelled");
    assert.equal(data.canBeCancelled, false);
    assert.deepEqual(data.timeline.map(({ status }) => status), ["pending", "cancelled"]);
    const [{ reason }] = await sql("SELECT cancellation_reason AS reason FROM orders WHERE id = $1", [id]);
    assert.equal(reason, "Wrong colour");
});

test("10 clicks at once return the stock only once", async () => {
    const id = await orderMugs(ann, 3);
    const results = await Promise.all(Array.from({ length: 10 }, () => cancel(id, ann)));
    assert.equal(results.filter(({ status }) => status === 200).length, 1);
    assert.equal(results.filter(({ status }) => status === 400).length, 9);
    assert.equal(await getStock(mug), 10);
});

test("a shipped order cannot be cancelled", async () => {
    const id = await orderMugs(ann, 2);
    await sql("UPDATE orders SET status = 'shipped' WHERE id = $1", [id]);
    const { status, message } = await cancel(id, ann);
    assert.equal(status, 400);
    assert.match(message, /already shipped/);
    assert.equal(await getStock(mug), 8);
});

test("one user cannot cancel the order of another", async () => {
    const id = await orderMugs(ann, 1);
    assert.equal((await cancel(id, bob)).status, 404);
    assert.equal(await getStock(mug), 7);
});

test("a wrong id gets 400 and no login gets 401", async () => {
    assert.equal((await cancel("abc", ann)).status, 400);
    assert.equal((await cancel(mug, {})).status, 401);
});

test("cancelling and ordering at the same time keeps the stock right", async () => {
    await sql("UPDATE products SET stock = 500 WHERE id IN ($1, $2)", [mug, pen]);
    const buyers = await Promise.all(Array.from({ length: 40 }, (_, i) => createBuyer(`buyer${i}@example.com`)));
    // In a different order each time, so a wrong lock order would show up.
    const fillBag = async ({ token }, i) => {
        for (const id of i % 2 ? [mug, pen] : [pen, mug]) await addToBag(token, id, 1);
    };
    await Promise.all(buyers.map(fillBag));
    const old = await Promise.all(buyers.map(placeOrder));
    await Promise.all(buyers.map(fillBag));

    const cancelled = await Promise.all(buyers.flatMap((buyer, i) => [cancel(old[i], buyer), placeOrder(buyer)]));
    assert.equal(cancelled.filter((result) => result.status === 200).length, 40);
    assert.equal(await getStock(mug), 460); // 80 bought, 40 returned
    assert.equal(await getStock(pen), 460);
});
