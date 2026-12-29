import assert from "node:assert/strict";
import { before, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { PASSWORD, createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let admin, ann, annId, adminId, mug;
const send = (method, path, body, token = admin) => call(method, `/admin/users${path}`, { token, body });
const findId = async (email) => (await sql("SELECT id FROM users WHERE email = $1", [email]))[0].id;
const login = () => call("POST", "/auth/login", { body: { email: "ann@example.com", password: PASSWORD } });
const orderMugs = async (quantity) => {
    await addToBag(ann.token, mug, quantity);
    const body = { shippingAddressId: ann.addressId, paymentMethod: "cash_on_delivery" };
    return (await call("POST", "/user/orders", { token: ann.token, body })).data.order._id;
};

before(async () => {
    await emptyDatabase();
    admin = await createUser("admin@example.com", "admin");
    ann = await createBuyer("ann@example.com");
    adminId = await findId("admin@example.com");
    annId = await findId("ann@example.com");
    mug = await createProduct({ name: "Mug", pricePaise: 40000 });
});

test("the list can be searched and never sends passwords", async () => {
    const { data } = await send("GET", "?search=");
    assert.equal(data.pagination.total, 2);
    assert.doesNotMatch(JSON.stringify(data), /password|\$2b\$|refresh/i);
    assert.deepEqual((await send("GET", "?search=ANN@")).data.users.map(({ _id }) => _id), [annId]);
    assert.equal((await send("GET", "?search=%25")).data.users.length, 0); // "%" is only text
});

test("the user page shows the address, the orders and the money spent", async () => {
    await orderMugs(2);
    const cancelled = await orderMugs(1);
    await call("PATCH", `/user/orders/${cancelled}/cancel`, { token: ann.token, body: {} });

    const { data } = await send("GET", `/${annId}`);
    assert.equal(data.user.addresses[0].city, "Rishra");
    assert.deepEqual(data.stats, { orderCount: 2, totalSpent: 800 });
    assert.equal(data.recentOrders[0].status, "cancelled");
});

test("a blocked user is stopped at once, and can come back", async () => {
    assert.equal((await send("PATCH", `/${annId}/toggle-active`)).data.isActive, false);
    assert.equal((await call("GET", "/user/cart", { token: ann.token })).status, 403);
    assert.equal((await login()).status, 403);
    assert.equal((await send("PATCH", `/${annId}/toggle-active`)).data.isActive, true);
    assert.equal((await login()).status, 200);
});

test("a new admin can open admin pages, until the right is removed", async () => {
    await send("PATCH", `/${annId}/role`, { role: "admin" });
    assert.equal((await send("GET", "", undefined, ann.token)).status, 200);
    await send("PATCH", `/${annId}/role`, { role: "user" });
    assert.equal((await send("GET", "", undefined, ann.token)).status, 403);
    assert.equal((await send("PATCH", `/${annId}/role`, { role: "boss" })).status, 400);
});

test("an admin cannot change their own account here", async () => {
    assert.equal((await send("PATCH", `/${adminId}/role`, { role: "user" })).status, 400);
    assert.equal((await send("PATCH", `/${adminId}/toggle-active`)).status, 400);
    assert.equal((await send("DELETE", `/${adminId}`)).status, 400);
});

test("a user with an open order cannot be deleted", async () => {
    assert.equal((await send("DELETE", `/${annId}`)).status, 400);
    assert.equal((await login()).status, 200);
});

test("a deleted user leaves the list, but the orders stay", async () => {
    await sql("UPDATE orders SET status = 'delivered' WHERE status = 'confirmed'");
    assert.equal((await send("DELETE", `/${annId}`)).status, 200);
    assert.notEqual((await login()).status, 200);
    assert.equal((await send("GET", "")).data.pagination.total, 1);
    assert.equal((await call("GET", "/admin/orders", { token: admin })).data.pagination.total, 2);
});

test("wrong and unknown ids are refused", async () => {
    const unknown = "01a2c00c-40f8-7391-a9b8-693883f60f29";
    assert.equal((await send("GET", "/abc")).status, 400);
    assert.equal((await send("GET", `/${unknown}`)).status, 404);
    assert.equal((await send("PATCH", `/${unknown}/toggle-active`)).status, 404);
});
