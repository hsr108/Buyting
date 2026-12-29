import assert from "node:assert/strict";
import { before, test } from "node:test";
import { call } from "./helpers/call.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let admin, customer, category, mug;
const send = (method, path, body, token = admin) => call(method, `/admin/products${path}`, { token, body });
const getProduct = async (id) => (await call("GET", `/public/products/${id}`)).data;

// The admin page sends a form, because a product can have pictures.
const makeForm = (changes) => {
    const form = new FormData();
    const fields = {
        name: "Red Mug", description: "A mug", price: "499.99", stock: "5", category, discountPercentage: "0",
        features: '["Big"]', specifications: '{"Material":"Clay"}', customizationOptions: "[]",
        imageStrategy: "append", ...changes
    };
    for (const [name, value] of Object.entries(fields)) form.append(name, value);
    return form;
};

before(async () => {
    await emptyDatabase();
    admin = await createUser("admin@example.com", "admin");
    customer = await createUser("customer@example.com");
    category = (await call("POST", "/admin/categories", { token: admin, body: { name: "Mugs" } })).data._id;
});

test("an admin can add a product", async () => {
    const { status, data } = await send("POST", "", makeForm());
    assert.equal(status, 201);
    mug = data._id;
    const product = await getProduct(mug);
    assert.equal(product.price, 499.99);
    assert.equal(product.specifications.Material, "Clay");
});

test("a customer cannot add a product", async () => {
    assert.equal((await send("POST", "", makeForm(), customer)).status, 403);
});

test("a discount changes the price to pay", async () => {
    await send("PUT", `/${mug}`, makeForm({ discountPercentage: "15" }));
    const product = await getProduct(mug);
    assert.equal(product.price, 499.99);
    assert.equal(product.discountedPrice, 424.99);
});

const wrongValues = {
    price: "-1", stock: "1.5", discountPercentage: "101", name: "", features: "not json",
    specifications: "null", category: "01a2c00c-40f8-7391-a9b8-693883f60f29"
};
for (const [field, value] of Object.entries(wrongValues)) {
    test(`a wrong ${field} is refused`, async () => {
        assert.equal((await send("POST", "", makeForm({ [field]: value }))).status, 400);
    });
}

test("pictures are removed by their place in the list", async () => {
    await sql(`UPDATE products SET images = '[{"url":"a"},{"url":"b"},{"url":"c"}]' WHERE id = $1`, [mug]);
    await send("PUT", `/${mug}`, makeForm({ imagesToRemove: "[0,2]" }));
    assert.deepEqual((await getProduct(mug)).images.map(({ url }) => url), ["b"]);
});

test("a deleted product leaves the shop but stays in the database", async () => {
    assert.equal((await send("DELETE", `/${mug}`)).status, 200);
    assert.equal((await call("GET", `/public/products/${mug}`)).status, 404);
    assert.equal((await sql("SELECT status FROM products WHERE id = $1", [mug]))[0].status, "archived");
});
