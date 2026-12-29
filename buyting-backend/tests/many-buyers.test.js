import assert from "node:assert/strict";
import { before, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { getStock } from "./helpers/getStock.js";
import { sql } from "./helpers/sql.js";

let buyers;
const orderAllAtOnce = () => Promise.all(buyers.map(({ token, addressId }) =>
    call("POST", "/user/orders", { token, body: { shippingAddressId: addressId, paymentMethod: "cash_on_delivery" } })
));
const count = (results, status) => results.filter((result) => result.status === status).length;

before(async () => {
    await emptyDatabase();
    buyers = await Promise.all(Array.from({ length: 100 }, (_, i) => createBuyer(`buyer${i}@example.com`)));
});

test("100 buyers, 10 in stock: exactly 10 orders", async () => {
    const mug = await createProduct({ name: "Last mugs", stock: 10 });
    await Promise.all(buyers.map(({ token }) => addToBag(token, mug, 1)));

    const results = await orderAllAtOnce();
    assert.equal(count(results, 201), 10);
    assert.equal(count(results, 409), 90);
    assert.equal(await getStock(mug), 0);
    const [{ total }] = await sql("SELECT count(*)::int AS total FROM orders");
    assert.equal(total, 10);

    await Promise.all(buyers.map(({ token }) => call("DELETE", `/user/cart/${mug}`, { token })));
});

test("100 orders with the same two products do not block each other", async () => {
    const pen = await createProduct({ name: "Pen", stock: 1000 });
    const cup = await createProduct({ name: "Cup", stock: 1000 });
    await Promise.all(buyers.map(async ({ token }, i) => {
        for (const id of i % 2 ? [pen, cup] : [cup, pen]) await addToBag(token, id, 1);
    }));

    assert.equal(count(await orderAllAtOnce(), 201), 100);
    assert.equal(await getStock(pen), 900);
    assert.equal(await getStock(cup), 900);
});
