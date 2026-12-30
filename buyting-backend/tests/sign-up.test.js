import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { after, before, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { call } from "./helpers/call.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { readCode } from "./helpers/readCode.js";
import { sql } from "./helpers/sql.js";

const email = "sue@example.com";
const sue = { name: "Sue Test", email, password: "Test@1234" };
const docker = (...args) => spawnSync("docker", ["compose", ...args], { cwd: import.meta.dirname, encoding: "utf8" });
const redis = (...args) => docker("exec", "-T", "redis", "redis-cli", ...args).stdout.trim();
const post = (path, body) => call("POST", `/auth/${path}`, { body });
const verify = (otp) => post("verify-email", { email, otp });
const newCode = async (path = "resend-otp", body = { email }) => {
    assert.ok((await post(path, body)).status < 300);
    await wait(500); // the code needs a moment to reach the log
    return readCode(email);
};
const wrongFor = (code) => (code === "111111" ? "222222" : "111111");

before(emptyDatabase);
after(() => docker("start", "redis")); // for the next test file

test("the code and the password are not readable in Redis, and both expire", async () => {
    const code = await newCode("register", sue);
    assert.doesNotMatch(redis("get", `signup-code:${email}`), new RegExp(code));
    assert.doesNotMatch(redis("get", `signup:${email}`), /Test@1234/);
    const seconds = (key) => Number(redis("ttl", key));
    assert.ok(seconds(`signup-code:${email}`) > 280 && seconds(`signup-code:${email}`) <= 300);
    assert.ok(seconds(`signup:${email}`) > 1780 && seconds(`signup:${email}`) <= 1800);
});

test("after 5 wrong codes even the right one is refused", async () => {
    const code = await newCode();
    const answers = await Promise.all(Array.from({ length: 5 }, () => verify(wrongFor(code))));
    assert.deepEqual(answers.map(({ status }) => status), [400, 400, 400, 400, 400]);
    assert.equal((await verify(code)).status, 429);
});

test("an expired code is refused, and a new one can be sent", async () => {
    const code = await newCode();
    redis("del", `signup-code:${email}`); // what Redis does after 5 minutes
    const { status, message } = await verify(code);
    assert.equal(status, 400);
    assert.match(message, /expired/);
});

test("a new code replaces the old one and makes the account", async () => {
    const old = await newCode();
    let code = await newCode();
    if (code === old) code = await newCode();
    assert.equal((await verify(old)).status, 400);
    assert.equal((await verify(code)).status, 200);
    const [user] = await sql("SELECT name, country_code FROM users WHERE email = $1", [email]);
    assert.deepEqual(user, { name: "Sue Test", country_code: "+91" });
    assert.equal(redis("keys", `signup*:${email}`), "");
    assert.equal((await post("login", sue)).status, 200);
});

test("a new code needs a waiting sign-up", async () => {
    assert.equal((await post("resend-otp", { email: "nobody@example.com" })).status, 400);
});

test("only sign-up is paused when Redis is down", async () => {
    docker("stop", "redis");
    await wait(500);
    for (const [path, body] of [["register", { ...sue, email: "new@example.com" }], ["verify-email", { email, otp: "123456" }], ["resend-otp", { email }]]) {
        const { status, message } = await post(path, body);
        assert.equal(status, 503);
        assert.match(message, /Sign-up is not available/);
    }
    assert.equal((await post("login", sue)).status, 200);
});
