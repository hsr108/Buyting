import assert from "node:assert/strict";
import { before, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { call } from "./helpers/call.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { readCode } from "./helpers/readCode.js";
import { sql } from "./helpers/sql.js";

const ann = { name: "Ann Test", email: "ann.test@gmail.com", password: "Test@1234" };
const post = (path, body, token) => call("POST", `/auth/${path}`, { body, token });
const signUp = async (user) => {
    await post("register", user);
    await wait(500); // the code needs a moment to reach the log
    return readCode(user.email);
};
let session;

before(emptyDatabase);

test("sign-up needs the right code", async () => {
    const otp = await signUp(ann);
    const wrong = otp === "111111" ? "222222" : "111111";
    assert.equal((await post("verify-email", { email: ann.email, otp: wrong })).status, 400);
    assert.ok((await post("verify-email", { email: ann.email, otp })).status < 300);
    assert.equal((await sql("SELECT email FROM users"))[0].email, ann.email);
});

test("the same email cannot sign up twice", async () => {
    assert.ok((await post("register", ann)).status >= 400);
});

test("a code sent twice at once makes one account", async () => {
    const bob = { ...ann, email: "bob@example.com" };
    const otp = await signUp(bob);
    const results = await Promise.all([1, 2].map(() => post("verify-email", { email: bob.email, otp })));
    assert.equal(results.filter(({ status }) => status < 300).length, 1);
});

test("login works, and the password is never sent back", async () => {
    session = (await post("login", ann)).data;
    assert.ok(session.accessToken);
    assert.doesNotMatch(JSON.stringify(session), /password|\$2b\$/);
});

test("a wrong password or email is refused", async () => {
    assert.equal((await post("login", { ...ann, password: "wrong" })).status, 401);
    assert.ok((await post("login", { ...ann, email: "no@example.com" })).status >= 400);
});

test("a refresh token works only once", async () => {
    await wait(1100); // tokens made in the same second are equal
    const { refreshToken } = session;
    const result = await post("refresh-token", { refreshToken });
    assert.equal(result.status, 200);
    assert.equal((await post("refresh-token", { refreshToken })).status, 401);
    session = result.data;
});

test("only an admin can open admin pages", async () => {
    const open = () => call("GET", "/admin/categories", { token: session.accessToken });
    assert.equal((await open()).status, 403);
    await sql("UPDATE users SET role = 'admin' WHERE email = $1", [ann.email]);
    assert.equal((await open()).status, 200);
});

test("a blocked user is stopped at once", async () => {
    await sql("UPDATE users SET is_active = false WHERE email = $1", [ann.email]);
    assert.equal((await call("GET", "/auth/me", { token: session.accessToken })).status, 403);
    assert.equal((await post("login", ann)).status, 403);
    await sql("UPDATE users SET is_active = true WHERE email = $1", [ann.email]);
});

test("after logout the refresh token does not work", async () => {
    assert.equal((await post("logout", {}, session.accessToken)).status, 200);
    assert.equal((await post("refresh-token", { refreshToken: session.refreshToken })).status, 401);
});
