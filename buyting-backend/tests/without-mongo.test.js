import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { after, before, test } from "node:test";
import { addToBag } from "./helpers/addToBag.js";
import { call } from "./helpers/call.js";
import { createBuyer } from "./helpers/createBuyer.js";
import { createProduct } from "./helpers/createProduct.js";
import { PASSWORD } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { getStock } from "./helpers/getStock.js";
import { connectLogs, waitForLog } from "./helpers/logs.js";
import { readCode } from "./helpers/readCode.js";

let ann, mug;
const docker = (...args) =>
    assert.equal(spawnSync("docker", ["compose", ...args], { cwd: import.meta.dirname }).status, 0);
const newUser = { name: "Bob", email: "bob@example.com", password: PASSWORD, phone: "9876543210", countryCode: "+91" };

// Everything a customer needs to buy something. Fails if any step is slow.
const buyMug = async () => {
    const start = Date.now();
    const { status, data } = await call("POST", "/auth/login", { body: { email: "ann@example.com", password: PASSWORD } });
    assert.equal(status, 200);
    const token = data.accessToken;
    assert.equal((await call("GET", "/public/products?search=mug", { token })).data.products.length, 1);
    assert.equal((await call("GET", `/public/products/${mug}`, { token })).status, 200);
    await addToBag(token, mug, 1);
    const body = { shippingAddressId: ann.addressId, paymentMethod: "cash_on_delivery" };
    assert.equal((await call("POST", "/user/orders", { token, body })).status, 201);
    assert.ok(Date.now() - start < 3000, "the shop became slow");
};

before(async () => {
    await emptyDatabase();
    ann = await createBuyer("ann@example.com");
    mug = await createProduct({ name: "Mug", stock: 10 });
});
after(() => docker("start", "mongo")); // for the next test file

test("customers can buy when MongoDB stops", async () => {
    docker("stop", "mongo");
    await buyMug();
    assert.equal(await getStock(mug), 9);
});

test("the shop also starts without MongoDB", async () => {
    docker("restart", "api");
    const isOpen = () => fetch("http://localhost:8001/api/health").then(({ ok }) => ok, () => false);
    for (let i = 0; i < 20 && !(await isOpen()); i++) await new Promise((resolve) => setTimeout(resolve, 1000));
    await buyMug();
    assert.equal(await getStock(mug), 8);
});

test("new customers can sign up without MongoDB", async () => {
    assert.equal((await call("POST", "/auth/register", { body: newUser })).status, 201);
    await new Promise((resolve) => setTimeout(resolve, 500)); // the code needs a moment to reach the log
    const body = { email: newUser.email, otp: readCode(newUser.email) };
    assert.equal((await call("POST", "/auth/verify-email", { body })).status, 200);
});

test("logs come back without a restart", async () => {
    docker("start", "mongo");
    const logs = await connectLogs();
    let log;
    for (let i = 0; i < 8 && !log; i++) { // the API tries again every 10 seconds
        await addToBag(ann.token, mug, 1);
        log = await waitForLog(logs.collection("useractivities"), { activityType: "cart_add", productId: mug });
    }
    assert.ok(log);
    await logs.close();
});
