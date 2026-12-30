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

test("every visitor has their own counter behind Render, and cannot fake a new one", async () => {
    const left = async (visitor, faked) => {
        const { headers } = await fetch(`${API}/v1/public/categories`, {
            headers: { "CF-Connecting-IP": visitor, "X-Forwarded-For": faked }
        });
        return Number(headers.get("RateLimit-Remaining"));
    };
    const first = await left("203.0.113.1", "10.0.0.1");
    assert.equal(await left("203.0.113.1", "10.0.0.2"), first - 1);
    assert.equal(await left("203.0.113.2", "10.0.0.2"), first);
});
