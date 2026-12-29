import assert from "node:assert/strict";
import { before, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { getStock } from "./helpers/getStock.js";

let admin, ann, mug;
const send = (method, path, body, token = admin) => call(method, `/admin/orders${path}`, { token, body });
const setStatus = (id, status, token) => send("PATCH", `/${id}/status`, { status }, token);
const orderMugs = async (quantity) => {
    await addToBag(ann.token, mug, quantity);
    const body = { shippingAddressId: ann.addressId, paymentMethod: "cash_on_delivery" };
    return (await call("POST", "/user/orders", { token: ann.token, body })).data.order._id;
};

before(async () => {
    await emptyDatabase();
    admin = await createUser("admin@example.com", "admin");
    ann = await createBuyer("ann@example.com");
    mug = await createProduct({ name: "Mug", stock: 100 });
});

test("an order goes step by step, and cash is paid on delivery", async () => {
    const id = await orderMugs(2);
    let order = (await send("GET", `/${id}`)).data;
    assert.equal(order.user.email, "ann@example.com");
    assert.equal(order.items[0].quantity, 2);
    assert.equal(order.paymentInfo.status, "pending");
    assert.deepEqual(order.nextStatuses, ["processing", "cancelled"]);

    for (const status of ["processing", "shipped", "delivered"]) {
        assert.equal((await setStatus(id, status)).status, 200);
    }
    order = (await send("GET", `/${id}`)).data;
    assert.equal(order.status, "delivered");
    assert.equal(order.paymentInfo.status, "completed");
});

test("an order cannot skip a step or use an unknown status", async () => {
    const id = await orderMugs(1);
    assert.equal((await setStatus(id, "delivered")).status, 400);
    assert.equal((await setStatus(id, "lost")).status, 400);
    assert.equal((await send("GET", `/${id}`)).data.status, "confirmed");
});

test("cancelling returns the stock once, and the order cannot start again", async () => {
    const stock = await getStock(mug);
    const id = await orderMugs(5);
    const results = await Promise.all(Array.from({ length: 10 }, () => setStatus(id, "cancelled")));
    assert.equal(results.filter(({ status }) => status === 200).length, 1);
    assert.equal(await getStock(mug), stock);
    assert.equal((await setStatus(id, "processing")).status, 400);
});

test("admin and customer cancelling together return the stock once", async () => {
    const stock = await getStock(mug);
    for (let i = 0; i < 10; i++) {
        const id = await orderMugs(1);
        const results = await Promise.all([
            setStatus(id, "cancelled"),
            call("PATCH", `/user/orders/${id}/cancel`, { token: ann.token, body: {} })
        ]);
        assert.equal(results.filter(({ status }) => status === 200).length, 1);
    }
    assert.equal(await getStock(mug), stock);
});

test("the list can be filtered by status", async () => {
    const all = (await send("GET", "?limit=5")).data;
    assert.equal(all.pagination.total, 13);
    assert.equal(all.orders.length, 5);
    assert.equal(all.orders[0].user.name, "Test");
    const delivered = (await send("GET", "?status=delivered")).data;
    assert.equal(delivered.pagination.total, 1);
    assert.equal(delivered.orders[0].status, "delivered");
});

test("only a finished order can be deleted", async () => {
    const id = await orderMugs(1);
    assert.equal((await send("DELETE", `/${id}`)).status, 400);
    await setStatus(id, "cancelled");
    assert.equal((await send("DELETE", `/${id}`)).status, 200);
    assert.equal((await send("GET", `/${id}`)).status, 404);
});

test("a customer cannot use admin orders", async () => {
    const id = await orderMugs(1);
    assert.equal((await send("GET", "", undefined, ann.token)).status, 403);
    assert.equal((await setStatus(id, "cancelled", ann.token)).status, 403);
    assert.equal((await send("GET", "/abc")).status, 400);
});
