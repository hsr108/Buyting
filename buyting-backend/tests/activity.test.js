import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { call } from "./helpers/call.js";
import { createProduct } from "./helpers/createProduct.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { connectLogs, waitForLog } from "./helpers/logs.js";
import { sql } from "./helpers/sql.js";

let logs, activities, behaviors, ann, annId, mug;
const add = (path) => call("POST", path, { token: ann, body: { productId: mug, quantity: 2 } });

before(async () => {
    await emptyDatabase();
    logs = await connectLogs();
    activities = logs.collection("useractivities");
    behaviors = logs.collection("userbehaviors");
    ann = await createUser("ann@example.com");
    [{ id: annId }] = await sql("SELECT id FROM users WHERE email = 'ann@example.com'");
    mug = await createProduct({ name: "Mug" });
});
after(() => logs.close());

test("adding to the bag is logged with the user and the product", async () => {
    assert.equal((await add("/user/cart")).status, 200);
    const filter = { userId: annId, productId: mug };
    assert.equal((await waitForLog(behaviors, { ...filter, interactionType: "cart_add" }))?.quantity, 2);
    assert.equal((await waitForLog(activities, { ...filter, activityType: "cart_add" }))?.isAnonymous, false);
});

test("adding to the wishlist is logged", async () => {
    assert.equal((await add("/user/wishlist")).status, 200);
    const filter = { userId: annId, productId: mug };
    assert.ok(await waitForLog(behaviors, { ...filter, interactionType: "wishlist_add" }));
    assert.ok(await waitForLog(activities, { ...filter, activityType: "wishlist_add" }));
});

test("a visitor's product view and search are logged without a user", async () => {
    await call("GET", `/public/products/${mug}`);
    const view = await waitForLog(activities, { activityType: "view", productId: mug });
    assert.equal(view?.isAnonymous, true);
    assert.equal(view.userId, undefined);

    await call("GET", "/public/products?search=mug");
    const search = await waitForLog(activities, { activityType: "search", "metadata.searchQuery": "mug" });
    assert.equal(search?.isAnonymous, true);
    assert.equal(search.metadata.resultCount, 1);
});

test("a logged-in customer's product view and search are logged with the user", async () => {
    await call("GET", `/public/products/${mug}`, { token: ann });
    assert.ok(await waitForLog(activities, { activityType: "view", userId: annId, productId: mug }));
    assert.ok(await waitForLog(behaviors, { interactionType: "product_view", userId: annId, productId: mug }));

    await call("GET", "/public/products?search=unicorn", { token: ann });
    const search = await waitForLog(activities, { activityType: "search", userId: annId });
    assert.equal(search?.metadata.resultCount, 0); // people look for it, but we do not sell it
    assert.ok(await waitForLog(behaviors, { interactionType: "search", userId: annId, searchQuery: "unicorn" }));
});

test("the view is logged when the browser sends the page it came from", async () => {
    await fetch(`http://localhost:8001/api/v1/public/products/${mug}`, {
        headers: { Authorization: `Bearer ${ann}`, Referer: "http://localhost:5173/shop" }
    });
    assert.ok(await waitForLog(behaviors, { interactionType: "product_view", source: "http://localhost:5173/shop" }));
});

test("page 2 is not a new search, and a bad login does not close the shop", async () => {
    await call("GET", "/public/products?search=paging&page=2");
    assert.equal((await call("GET", "/public/products?search=marker", { token: "not-a-token" })).status, 200);
    assert.ok(await waitForLog(activities, { "metadata.searchQuery": "marker", isAnonymous: true }));
    assert.equal(await activities.countDocuments({ "metadata.searchQuery": "paging" }), 0);
});

test("MongoDB deletes old logs by itself", async () => {
    const days = async (collection) => (await collection.indexes())
        .filter(({ expireAfterSeconds }) => expireAfterSeconds)
        .map(({ key, expireAfterSeconds }) => [Object.keys(key)[0], expireAfterSeconds / 86400]);
    assert.deepEqual(await days(activities), [["createdAt", 180]]);
    assert.deepEqual(await days(behaviors), [["createdAt", 365]]);
});

test("the customer can shop when MongoDB refuses the log", async () => {
    const refuse = (level) => Promise.all(["useractivities", "userbehaviors"].map((collMod) =>
        logs.db.command({ collMod, validator: { neverThere: { $exists: true } }, validationLevel: level })));
    await refuse("strict");
    const saved = await behaviors.countDocuments();
    assert.equal((await add("/user/cart")).status, 200);
    const { data } = await call("GET", "/user/cart", { token: ann });
    assert.equal(data.items[0].quantity, 4);
    await new Promise((resolve) => setTimeout(resolve, 500));
    assert.equal(await behaviors.countDocuments(), saved);
    await refuse("off");
});

test("the old recommendation routes are gone", async () => {
    for (const path of ["/user/recommendations", "/user/recently-viewed"]) {
        assert.equal((await call("GET", path, { token: ann })).status, 404);
    }
});
