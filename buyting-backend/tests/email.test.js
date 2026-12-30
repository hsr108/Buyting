import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { OAuth2Client } from "google-auth-library";
import { verifyGoogleIdToken } from "../src/utils/googleAuth.js";
import { sendEmail } from "../src/utils/sendEmail.js";

const realFetch = globalThis.fetch;
afterEach(() => {
    globalThis.fetch = realFetch;
    delete process.env.BREVO_API_KEY;
});

test("an email goes to Brevo with our key and sender", async () => {
    Object.assign(process.env, { BREVO_API_KEY: "test-key", EMAIL_FROM: "shop@example.com" });
    let sent;
    globalThis.fetch = async (url, options) => {
        sent = { url, key: options.headers["api-key"], ...JSON.parse(options.body) };
        return new Response("{}", { status: 201 });
    };
    assert.equal(await sendEmail("ann@example.com", "Hi", "<p>1</p>"), true);
    assert.deepEqual(sent, {
        url: "https://api.brevo.com/v3/smtp/email", key: "test-key",
        sender: { name: "Buyting", email: "shop@example.com" },
        to: [{ email: "ann@example.com" }], subject: "Hi", htmlContent: "<p>1</p>"
    });
});

test("a refused email or a missing key returns false", async () => {
    globalThis.fetch = async () => new Response("bad key", { status: 401 });
    assert.equal(await sendEmail("ann@example.com", "Hi", "x"), false);
    process.env.BREVO_API_KEY = "wrong";
    assert.equal(await sendEmail("ann@example.com", "Hi", "x"), false);
});

test("Google login is off without our own client id", async (t) => {
    delete process.env.GOOGLE_CLIENT_ID;
    t.mock.method(OAuth2Client.prototype, "verifyIdToken", async () => ({ getPayload: () => ({ email: "a@b.c" }) }));
    assert.equal(await verifyGoogleIdToken("token made for another website"), null);
});
