import assert from "node:assert/strict";
import { before, test } from "node:test";
import { call } from "./helpers/call.js";
import { createProduct } from "./helpers/createProduct.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let ann, bob, mug;
const COMMENT = "I use this every day.";
const send = (token, changes) =>
    call("POST", "/user/reviews", { token, body: { productId: mug, rating: 5, comment: COMMENT, ...changes } });
const getReviews = async (id = mug) =>
    (await call("GET", `/user/reviews?productId=${id}&limit=20`, { token: ann })).data.reviews;
const getRating = async (id = mug) => {
    const { averageRating, reviewCount } = (await call("GET", `/public/products/${id}`)).data;
    return [averageRating, reviewCount];
};

before(async () => {
    await emptyDatabase();
    ann = await createUser("ann@example.com");
    bob = await createUser("bob@example.com");
    mug = await createProduct({ name: "Mug" });
});

test("a new product has no reviews", async () => {
    assert.deepEqual(await getReviews(), []);
    assert.deepEqual(await getRating(), [0, 0]);
});

test("a review shows on the product and changes the average", async () => {
    assert.equal((await send(ann, { rating: 5 })).status, 201);
    assert.equal((await send(bob, { rating: 2, comment: "It broke after a week." })).status, 201);
    assert.deepEqual((await getReviews()).map(({ comment }) => comment), ["It broke after a week.", COMMENT]);
    assert.deepEqual(await getRating(), [3.5, 2]);
});

test("the email of the writer is not sent", async () => {
    const reviews = await getReviews();
    assert.equal(reviews[0].userId.name, "Test");
    assert.doesNotMatch(JSON.stringify(reviews), /example\.com/);
});

test("a second review from the same user is refused", async () => {
    assert.equal((await send(ann, { rating: 1 })).status, 409);
    assert.deepEqual(await getRating(), [3.5, 2]);
});

test("10 clicks at once save one review", async () => {
    const pen = await createProduct({ name: "Pen" });
    const results = await Promise.all(Array.from({ length: 10 }, () => send(ann, { productId: pen })));
    assert.equal(results.filter(({ status }) => status === 201).length, 1);
    assert.deepEqual(await getRating(pen), [5, 1]);
});

test("30 users reviewing at once are all counted", async () => {
    const cup = await createProduct({ name: "Cup" });
    const users = await Promise.all(Array.from({ length: 30 }, (_, i) => createUser(`user${i}@example.com`)));
    await Promise.all(users.map((token, i) => send(token, { productId: cup, rating: i % 2 ? 4 : 5 })));
    assert.deepEqual(await getRating(cup), [4.5, 30]);
});

test("wrong reviews are refused", async () => {
    const carl = await createUser("carl@example.com");
    for (const changes of [{ rating: 0 }, { rating: 6 }, { rating: 4.5 }, { comment: "short" }, { productId: "abc" }]) {
        assert.equal((await send(carl, changes)).status, 400);
    }
    await sql("UPDATE products SET status = 'archived' WHERE id = $1", [mug]);
    assert.equal((await send(carl)).status, 404);
});

test("reviews need a product id and a login", async () => {
    assert.equal((await call("GET", "/user/reviews", { token: ann })).status, 400);
    assert.equal((await send(undefined)).status, 401);
});
