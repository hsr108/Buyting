import assert from "node:assert/strict";
import { before, test } from "node:test";
import { call } from "./helpers/call.js";
import { ADDRESS } from "./helpers/createBuyer.js";
import { PASSWORD, createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let ann, bob, home, work;
const send = (method, path, body, token = ann) => call(method, `/user${path}`, { token, body });
const getAddresses = async () => (await send("GET", "/addresses")).data;

before(async () => {
    await emptyDatabase();
    ann = await createUser("ann@example.com");
    bob = await createUser("bob@example.com");
});

test("the profile can change, but not the role", async () => {
    await send("PUT", "/profile", { name: "Ann New", phone: "9876543210" });
    const { data } = await send("PUT", "/profile", { name: "Ann Newer", role: "admin" });
    assert.equal(data.name, "Ann Newer");
    assert.equal(data.phone, "9876543210"); // not sent, so it is kept
    assert.equal(data.role, "user");
});

test("changing the password needs the current one", async () => {
    const newPassword = "Newer@1234";
    const login = (password) => call("POST", "/auth/login", { body: { email: "ann@example.com", password } });
    assert.equal((await send("PATCH", "/change-password", { currentPassword: "wrong", newPassword })).status, 400);
    assert.equal((await send("PATCH", "/change-password", { currentPassword: PASSWORD, newPassword })).status, 200);
    assert.equal((await login(PASSWORD)).status, 401);
    assert.equal((await login(newPassword)).status, 200);
});

test("there is only one default address", async () => {
    home = (await send("POST", "/addresses", ADDRESS)).data._id;
    work = (await send("POST", "/addresses", { ...ADDRESS, label: "Work", isDefault: false })).data._id;
    await send("PATCH", `/addresses/${work}/default`);
    await Promise.all([home, work, home, work].map((id) => send("PATCH", `/addresses/${id}/default`)));
    assert.equal((await getAddresses()).filter(({ isDefault }) => isDefault).length, 1);
});

test("a failed default change keeps the old default", async () => {
    const { status } = await send("PATCH", "/addresses/01a2c00c-40f8-7391-a9b8-693883f60f29/default");
    assert.equal(status, 404);
    assert.equal((await getAddresses()).filter(({ isDefault }) => isDefault).length, 1);
});

test("an address can be edited, but not with a wrong PIN code", async () => {
    assert.equal((await send("PUT", `/addresses/${home}`, { ...ADDRESS, city: "Mumbai" })).data.city, "Mumbai");
    assert.equal((await send("PUT", `/addresses/${home}`, { ...ADDRESS, postalCode: "12" })).status, 400);
});

test("one user cannot touch the address of another", async () => {
    assert.equal((await send("PUT", `/addresses/${home}`, ADDRESS, bob)).status, 404);
    assert.equal((await send("PATCH", `/addresses/${home}/default`, undefined, bob)).status, 404);
    assert.equal((await send("DELETE", `/addresses/${home}`, undefined, bob)).status, 404);
});

test("an address can be deleted", async () => {
    assert.equal((await send("DELETE", `/addresses/${home}`)).status, 200);
    assert.equal((await getAddresses()).length, 1);
});

test("an account with an open order cannot be closed", async () => {
    await sql(`INSERT INTO orders (user_id, idempotency_key, order_number, status, payment_method, shipping_address)
               SELECT id, uuidv7(), 'TEST1', 'shipped', 'cash_on_delivery', '{}' FROM users WHERE email = 'bob@example.com'`);
    assert.equal((await send("DELETE", "/account", undefined, bob)).status, 400);
});

test("a closed account cannot be used", async () => {
    assert.equal((await send("DELETE", "/account")).status, 200);
    assert.equal((await send("GET", "/profile")).status, 403);
});
