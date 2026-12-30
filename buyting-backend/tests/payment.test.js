import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { ADDRESS, createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { startFakeRazorpay } from "./helpers/fakeRazorpay.js";
import { getStock } from "./helpers/getStock.js";
import { sql } from "./helpers/sql.js";

let ann, mug, razorpay;
const payOnline = (key, addressId = ann.addressId) =>
    call("POST", "/user/orders", {
        token: ann.token, key, body: { shippingAddressId: addressId, paymentMethod: "online" }
    });
const countOrders = async () => (await sql("SELECT count(*)::int AS total FROM orders"))[0].total;

before(async () => {
    await emptyDatabase();
    razorpay = await startFakeRazorpay();
    ann = await createBuyer("ann@example.com");
    mug = await createProduct({ name: "Mug", pricePaise: 19999, discount: 10, stock: 10 });
});
after(() => razorpay.stop());

test("an online order takes the stock and waits for the payment", async () => {
    // Cash on delivery is not allowed at this pincode, but paying online is.
    const { data: far } = await call("POST", "/user/addresses", {
        token: ann.token, body: { ...ADDRESS, postalCode: "411001", isDefault: false }
    });
    await addToBag(ann.token, mug, 2);
    const { status, data } = await payOnline(randomUUID(), far._id);

    assert.equal(status, 201);
    assert.equal(data.order.status, "pending");
    assert.deepEqual(data.payment, { key: "test-only-id", gatewayId: "order_test1", amount: 35998 });
    assert.deepEqual(razorpay.orders, [{ amount: 35998, currency: "INR", receipt: data.order.orderNumber }]);
    assert.equal(await getStock(mug), 8);
    const [saved] = await sql("SELECT gateway_order_id, payment_status FROM orders");
    assert.deepEqual(saved, { gateway_order_id: "order_test1", payment_status: "pending" });
});

test("10 clicks at once make one order with one payment", async () => {
    await addToBag(ann.token, mug, 1);
    const key = randomUUID();
    const answers = await Promise.all(Array.from({ length: 10 }, () => payOnline(key)));
    assert.deepEqual(new Set(answers.map(({ status }) => status)), new Set([201]));
    assert.equal(new Set(answers.map(({ data }) => data.payment.gatewayId)).size, 1);
    assert.equal(await countOrders(), 2);
    assert.equal(await getStock(mug), 7);
});

test("when Razorpay is down, trying again continues the same order", async () => {
    await addToBag(ann.token, mug, 1);
    const key = randomUUID();
    razorpay.isDown = true;
    assert.equal((await payOnline(key)).status, 502);
    razorpay.isDown = false;
    assert.equal((await payOnline(key)).status, 201);
    assert.equal(await countOrders(), 3);
    assert.equal(await getStock(mug), 6);
});
