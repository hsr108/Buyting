import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { after, before, beforeEach, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { startFakeRazorpay } from "./helpers/fakeRazorpay.js";
import { sql } from "./helpers/sql.js";

let ann, bob, mug, razorpay, order, gatewayId;
const sign = (text, secret = "test-only-secret") => createHmac("sha256", secret).update(text).digest("hex");
const newOrder = async () => {
    await addToBag(ann.token, mug, 1);
    return (await call("POST", "/user/orders", {
        token: ann.token, body: { shippingAddressId: ann.addressId, paymentMethod: "online" }
    })).data;
};
const verify = (signature, { token = ann.token, paymentId = `pay_${gatewayId}` } = {}) =>
    call("POST", "/payment/verify", { token, body: { orderId: order._id, paymentId, signature } });
// Sends a message like Razorpay does, signed with the webhook secret.
const sendWebhook = async (event = "payment.captured", secret = "test-only-webhook") => {
    const body = JSON.stringify({ event, payload: { payment: { entity: { id: `pay_${gatewayId}`, order_id: gatewayId } } } });
    const response = await fetch("http://localhost:8001/api/v1/payment/webhook", {
        method: "POST", body, headers: { "Content-Type": "application/json", "X-Razorpay-Signature": sign(body, secret) }
    });
    return response.status;
};
const saved = async () => Object.values((await sql(
    "SELECT status, payment_status, gateway_payment_id FROM orders WHERE id = $1", [order._id]
))[0]);
const NOT_PAID = ["pending", "pending", null];
const paid = () => ["confirmed", "completed", `pay_${gatewayId}`];

before(async () => {
    await emptyDatabase();
    razorpay = await startFakeRazorpay();
    ann = await createBuyer("ann@example.com");
    bob = await createBuyer("bob@example.com");
    mug = await createProduct({ name: "Mug", stock: 50 });
});
beforeEach(async () => {
    const data = await newOrder();
    order = data.order;
    gatewayId = data.payment.gatewayId;
});
after(() => razorpay.stop());

test("a real payment confirms the order", async () => {
    const { status, data } = await verify(sign(`${gatewayId}|pay_${gatewayId}`));
    assert.equal(status, 200);
    assert.deepEqual(data, { status: "confirmed", paymentStatus: "completed" });
    assert.deepEqual(await saved(), paid());
});

test("a false payment changes nothing", async () => {
    const other = (await newOrder()).payment.gatewayId;
    const wrong = ["abc", sign("abc"), sign(`${gatewayId}|pay_${gatewayId}`, "guess"), sign(`${other}|pay_${gatewayId}`)];
    for (const signature of wrong) assert.equal((await verify(signature)).status, 400);
    assert.equal((await verify("")).status, 400);
    assert.deepEqual(await saved(), NOT_PAID);
});

test("only the buyer can confirm the payment", async () => {
    const signature = sign(`${gatewayId}|pay_${gatewayId}`);
    assert.equal((await verify(signature, { token: bob.token })).status, 404);
    assert.equal((await verify(signature, { token: null })).status, 401);
    assert.deepEqual(await saved(), NOT_PAID);
});

test("the webhook confirms the order when the customer closed the page", async () => {
    assert.equal(await sendWebhook(), 200);
    assert.deepEqual(await saved(), paid());
});

test("a webhook with a wrong signature is refused", async () => {
    assert.equal(await sendWebhook("payment.captured", "guess"), 400);
    assert.equal(await sendWebhook("payment.captured", ""), 400);
    assert.deepEqual(await saved(), NOT_PAID);
});

test("a failed payment leaves the order open, so the customer can try again", async () => {
    assert.equal(await sendWebhook("payment.failed"), 200);
    assert.deepEqual(await saved(), NOT_PAID);
});

test("the shop and the webhook together confirm the order once", async () => {
    const signature = sign(`${gatewayId}|pay_${gatewayId}`);
    const answers = await Promise.all([verify(signature), sendWebhook(), verify(signature), sendWebhook()]);
    assert.deepEqual(answers.map((answer) => answer.status ?? answer), [200, 200, 200, 200]);
    assert.deepEqual(await saved(), paid());
});

test("money for a cancelled order is marked to go back", async () => {
    await call("PATCH", `/user/orders/${order._id}/cancel`, { token: ann.token, body: {} });
    assert.equal((await verify(sign(`${gatewayId}|pay_${gatewayId}`))).status, 409);
    assert.deepEqual(await saved(), ["cancelled", "refund_due", `pay_${gatewayId}`]);
});
