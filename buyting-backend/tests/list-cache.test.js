import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { after, before, test } from "node:test";
import { call } from "./helpers/call.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let admin, category, mug;
const docker = (...args) =>
    assert.equal(spawnSync("docker", ["compose", ...args], { cwd: import.meta.dirname }).status, 0);
const lists = () => ["/public/products", "/public/products/featured", `/public/categories/${category}/products`];
const readNames = () => Promise.all(lists().map(async (path) => {
    const { data } = await call("GET", path);
    return (data.products ?? data)[0]?.name;
}));
const save = (method, path, name) => {
    const form = new FormData();
    const fields = { name, description: "A mug", price: "100", stock: "5", stockWas: "5", category };
    for (const [field, value] of Object.entries(fields)) form.append(field, value);
    return call(method, `/admin/products${path}`, { token: admin, body: form });
};
// Changes PostgreSQL directly, so the API does not know about it.
const renameInDatabase = (name) => sql("UPDATE products SET name = $1 WHERE id = $2", [name, mug]);

before(async () => {
    await emptyDatabase();
    admin = await createUser("admin@example.com", "admin");
    category = (await call("POST", "/admin/categories", { token: admin, body: { name: "Mugs" } })).data._id;
    mug = (await save("POST", "", "Red")).data._id;
});
after(() => docker("up", "-d", "--wait")); // for the next test file

test("the second visitor gets the list from Redis", async () => {
    assert.deepEqual(await readNames(), ["Red", "Red", "Red"]);
    await renameInDatabase("Secret");
    assert.deepEqual(await readNames(), ["Red", "Red", "Red"]);
});

test("a search always comes from PostgreSQL", async () => {
    assert.equal((await call("GET", "/public/products?search=secret")).data.products.length, 1);
});

test("visitors see an admin's change at once", async () => {
    await save("PUT", `/${mug}`, "Blue");
    assert.deepEqual(await readNames(), ["Blue", "Blue", "Blue"]);

    await call("PUT", `/admin/categories/${category}`, { token: admin, body: { name: "Cups" } });
    assert.equal((await call("GET", "/public/products")).data.products[0].category.name, "Cups");
});

test("different filters do not share a list", async () => {
    assert.equal((await call("GET", "/public/products?minPrice=500")).data.products.length, 0);
    assert.equal((await call("GET", "/public/products?minPrice=50")).data.products.length, 1);
});

test("the shop works when Redis is down", async () => {
    docker("stop", "redis");
    await renameInDatabase("Green");
    const start = Date.now();
    assert.deepEqual(await readNames(), ["Green", "Green", "Green"]);
    assert.equal((await save("PUT", `/${mug}`, "Yellow")).status, 200);
    assert.deepEqual(await readNames(), ["Yellow", "Yellow", "Yellow"]);
    assert.ok(Date.now() - start < 3000, "the shop became slow");
});

test("the cache comes back without a restart", async () => {
    docker("start", "redis");
    await new Promise((resolve) => setTimeout(resolve, 7000)); // the API tries again every 5 seconds
    await save("PUT", `/${mug}`, "Yellow");
    await readNames();
    await renameInDatabase("Hidden");
    assert.deepEqual(await readNames(), ["Yellow", "Yellow", "Yellow"]);
});

test("a deleted product leaves the lists at once", async () => {
    await call("DELETE", `/admin/products/${mug}`, { token: admin });
    assert.deepEqual(await readNames(), [undefined, undefined, undefined]);
});
