import assert from "node:assert/strict";
import { before, test } from "node:test";
import { call } from "./helpers/call.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";

let token, mugs, photoMugs;
const send = (method, path, body) => call(method, `/admin/categories${path}`, { token, body });

before(async () => {
    await emptyDatabase();
    token = await createUser("admin@example.com", "admin");
    mugs = (await send("POST", "", { name: "Mugs", parentCategory: null })).data._id;
    photoMugs = (await send("POST", "", { name: "Photo Mugs", parentCategory: mugs })).data._id;
});

test("two categories cannot have the same name", async () => {
    assert.equal((await send("POST", "", { name: "mugs" })).status, 409);
});

test("a category cannot be inside itself", async () => {
    assert.equal((await send("PUT", `/${mugs}`, { name: "Mugs", parentCategory: mugs })).status, 400);
    assert.equal((await send("PUT", `/${mugs}`, { name: "Mugs", parentCategory: photoMugs })).status, 400);
});

test("the shop sees the categories as a tree", async () => {
    const { data } = await call("GET", "/public/categories");
    assert.equal(data.length, 1);
    assert.equal(data[0].children[0].name, "Photo Mugs");
});

test("a category with a category inside cannot be deleted", async () => {
    assert.equal((await send("DELETE", `/${mugs}`)).status, 400);
    assert.equal((await send("DELETE", `/${photoMugs}`)).status, 200);
    assert.equal((await send("DELETE", `/${mugs}`)).status, 200);
});
