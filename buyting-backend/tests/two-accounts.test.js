import assert from "node:assert/strict";
import { test } from "node:test";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";

// The browser sends the API's cookies from both the shop and the admin portal.
test("a cookie from another account does not change who is logged in", async () => {
    await emptyDatabase();
    const admin = await createUser("admin@example.com", "admin");
    const customer = await createUser("ann@example.com");
    const response = await fetch("http://localhost:8001/api/v1/admin/orders", {
        headers: { Authorization: `Bearer ${admin}`, Cookie: `accessToken=${customer}` }
    });
    assert.equal(response.status, 200);
});
