import assert from "node:assert/strict";
import { test } from "node:test";

const API = "http://localhost:8001/api";
const SHOP = { Origin: "http://localhost:5173" };
const isCounted = ({ headers }) => headers.has("RateLimit-Limit");

test("requests are counted, and the shop may read the answer", async () => {
    const response = await fetch(`${API}/v1/public/categories`, { headers: SHOP });
    assert.equal(isCounted(response), true);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), SHOP.Origin);
});

test("the health check and the browser's own questions are not counted", async () => {
    assert.equal(isCounted(await fetch(`${API}/health`)), false);
    const question = await fetch(`${API}/v1/user/cart`, {
        method: "OPTIONS", headers: { ...SHOP, "Access-Control-Request-Method": "POST" }
    });
    assert.equal(question.status, 204);
    assert.equal(isCounted(question), false);
});