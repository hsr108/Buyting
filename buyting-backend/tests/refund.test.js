import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { after, before, beforeEach, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { startFakeRazorpay } from "./helpers/fakeRazorpay.js";
import { getStock } from "./helpers/getStock.js";
import { runPaymentJobs } from "./helpers/runPaymentJobs.js";
import { sql } from "./helpers/sql.js";

let admin, ann, mug, razorpay;
const newOrder = async (paymentMethod = "online") => {
    const key = randomUUID();
    await addToBag(ann.token, mug, 2);
    const { data } = await call("POST", "/user/orders", {
        token: ann.token, key, body: { shippingAddressId: ann.addressId, paymentMethod }
    });
    return { id: data.order._id, gatewayId: data.payment?.gatewayId, key };
};
// The money arrives at Razorpay. Our shop does not know it yet.
const payAtRazorpay = ({ gatewayId }) =>
    razorpay.payments.push({ id: `pay_${gatewayId}`, order_id: gatewayId, status: "captured", amount: 20000, amount_refunded: 0 });
const verify = ({ id, gatewayId }) => call("POST", "/payment/verify", {
    token: ann.token,
    body: {
        orderId: id, paymentId: `pay_${gatewayId}`,
        signature: createHmac("sha256", "test-only-secret").update(`${gatewayId}|pay_${gatewayId}`).digest("hex")
    }
});
const paidOrder = async () => {
    const order = await newOrder();
    payAtRazorpay(order);
    assert.equal((await verify(order)).status, 200);
    return order;
};
const cancel = ({ id }) => call("PATCH", `/user/orders/${id}/cancel`, { token: ann.token, body: {} });
const setStatus = ({ id }, status) => call("PATCH", `/admin/orders/${id}/status`, { token: admin, body: { status } });
const makeOld = ({ id }, minutes) =>
    sql("UPDATE orders SET created_at = now() - make_interval(mins => $2) WHERE id = $1", [id, minutes]);
const saved = async ({ id }) =>
    Object.values((await sql("SELECT status, payment_status FROM orders WHERE id = $1", [id]))[0]);

before(async () => {
    await emptyDatabase();
    razorpay = await startFakeRazorpay();
    admin = await createUser("admin@example.com", "admin");
    ann = await createBuyer("ann@example.com");
    mug = await createProduct({ name: "Mug", pricePaise: 10000, stock: 50 });
});
beforeEach(async () => {
    razorpay.refunds.length = 0;
    await sql("DELETE FROM orders");
    await sql("UPDATE products SET stock = 50");
});
after(() => razorpay.stop());

test("a customer who cancels a paid order gets all the money back, once", async () => {
    const order = await paidOrder();
    assert.match((await cancel(order)).message, /money back/);
    assert.deepEqual(await saved(order), ["cancelled", "refund_due"]);
    assert.equal(await getStock(mug), 50);

    await runPaymentJobs();
    await runPaymentJobs();
    assert.deepEqual(razorpay.refunds, [[`pay_${order.gatewayId}`, 20000]]);
    assert.deepEqual(await saved(order), ["cancelled", "refunded"]);
});

test("the money also goes back when the shop cancels, or refunds a delivered order", async () => {
    const cancelled = await paidOrder();
    const delivered = await paidOrder();
    await setStatus(cancelled, "cancelled");
    for (const status of ["processing", "shipped", "delivered", "refunded"]) await setStatus(delivered, status);

    await runPaymentJobs();
    assert.equal(razorpay.refunds.length, 2);
    assert.deepEqual(await saved(cancelled), ["cancelled", "refunded"]);
    assert.deepEqual(await saved(delivered), ["refunded", "refunded"]);
});

test("a cash order is only cancelled", async () => {
    const order = await newOrder("cash_on_delivery");
    assert.equal((await cancel(order)).message, "Your order is cancelled.");
    await runPaymentJobs();
    assert.deepEqual(await saved(order), ["cancelled", "pending"]);
    assert.deepEqual(razorpay.refunds, []);
});

test("when Razorpay is down, the refund is tried again and the order cannot be deleted", async () => {
    const order = await paidOrder();
    await cancel(order);
    razorpay.isDown = true;
    await runPaymentJobs();
    razorpay.isDown = false;
    assert.deepEqual(await saved(order), ["cancelled", "refund_due"]);
    assert.equal((await call("DELETE", `/admin/orders/${order.id}`, { token: admin })).status, 400);

    await runPaymentJobs();
    assert.deepEqual(await saved(order), ["cancelled", "refunded"]);
    assert.equal(razorpay.refunds.length, 1);
});

test("an order that is not paid within 15 minutes gives the stock back", async () => {
    const [old, young] = [await newOrder(), await newOrder()];
    await makeOld(old, 16);
    await makeOld(young, 14);
    await runPaymentJobs();
    assert.deepEqual(await saved(old), ["cancelled", "pending"]);
    assert.deepEqual(await saved(young), ["pending", "pending"]);
    assert.equal(await getStock(mug), 48);
    // Sending the cancelled order again must not look like a success.
    const again = await call("POST", "/user/orders", {
        token: ann.token, key: old.key, body: { shippingAddressId: ann.addressId, paymentMethod: "online" }
    });
    assert.equal(again.status, 409);
});

test("a payment that the shop missed is found at Razorpay", async () => {
    const [open, cancelled] = [await newOrder(), await newOrder()];
    payAtRazorpay(open);
    payAtRazorpay(cancelled);
    await makeOld(open, 16);
    await cancel(cancelled);
    await runPaymentJobs();
    assert.deepEqual(await saved(open), ["confirmed", "completed"]);
    assert.deepEqual(await saved(cancelled), ["cancelled", "refunded"]);
    assert.deepEqual(razorpay.refunds, [[`pay_${cancelled.gatewayId}`, 20000]]);
});

test("the customer can pay later from the order page", async () => {
    const order = await newOrder();
    const details = async () => (await call("GET", `/user/orders/${order.id}`, { token: ann.token })).data;
    assert.deepEqual((await details()).payment, { key: "test-only-id", gatewayId: order.gatewayId, amount: 20000 });
    payAtRazorpay(order);
    await verify(order);
    assert.equal((await details()).payment, null);
});
