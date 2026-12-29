import assert from "node:assert/strict";
import { before, test } from "node:test";
import { call } from "./helpers/call.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let admin, customer, category, mug;
const send = (method, path, body, token = admin) => call(method, `/admin/products${path}`, { token, body });
// Saving an old product also sends the stock that the form showed when it was opened.
const update = (changes) => send("PUT", `/${mug}`, makeForm({ stockWas: "5", ...changes }));
const setStock = (stock) => sql("UPDATE products SET stock = $1 WHERE id = $2", [stock, mug]);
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
    await update({ discountPercentage: "15" });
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

test("saving the form does not undo a sale made while it was open", async () => {
    await setStock(3); // the form opened with 5, then 2 were sold
    await update({ name: "Blue Mug" });
    assert.equal((await getProduct(mug)).stock, 3);
});

test("a changed stock is saved exactly", async () => {
    await setStock(5);
    assert.equal((await update({ stock: "15" })).status, 200);
    assert.equal((await getProduct(mug)).stock, 15);
});

test("a changed stock is not saved when something was sold meanwhile", async () => {
    await setStock(3); // the form opened with 5, then 2 were sold
    const { status, message } = await update({ stock: "15", name: "Lost Mug" });
    assert.equal(status, 409);
    assert.match(message, /stock changed/);
    const product = await getProduct(mug);
    assert.equal(product.stock, 3);
    assert.notEqual(product.name, "Lost Mug");

    // The form now knows the stock is 3. The admin saves again.
    assert.equal((await update({ stock: "15", stockWas: "3" })).status, 200);
    assert.equal((await getProduct(mug)).stock, 15);
});

test("30 sales during a save are all counted", async () => {
    const sell = () => sql("UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock >= 1", [mug]);
    const sales = () => Array.from({ length: 30 }, sell);

    await setStock(100);
    await Promise.all([...sales(), update({ name: "Green Mug", stock: "100", stockWas: "100" })]);
    assert.equal((await getProduct(mug)).stock, 70);

    await setStock(100);
    const [{ status }] = await Promise.all([update({ stock: "110", stockWas: "100" }), ...sales()]);
    assert.equal((await getProduct(mug)).stock, status === 200 ? 80 : 70); // saved first, or refused
});

test("a save without the old stock is refused", async () => {
    assert.equal((await send("PUT", `/${mug}`, makeForm())).status, 400);
});

test("pictures are removed by their place in the list", async () => {
    await sql(`UPDATE products SET images = '[{"url":"a"},{"url":"b"},{"url":"c"}]' WHERE id = $1`, [mug]);
    await update({ imagesToRemove: "[0,2]" });
    assert.deepEqual((await getProduct(mug)).images.map(({ url }) => url), ["b"]);
});

test("a picture can be added by its web address", async () => {
    const [first, second] = ["https://example.com/a.jpg", "https://example.com/b.jpg?w=500&h=500"];
    const { data } = await send("POST", "", makeForm({ name: "Linked Mug", imageUrls: JSON.stringify([first]) }));
    assert.deepEqual((await getProduct(data._id)).images.map(({ url }) => url), [first]);

    await update({ imageUrls: JSON.stringify([second]) });
    assert.deepEqual((await getProduct(mug)).images.map(({ url }) => url), ["b", second]);
});

for (const url of ["http://example.com/a.jpg", "javascript:alert(1)", "mug.jpg", "https://", 5]) {
    test(`${url} is refused as a picture address`, async () => {
        assert.equal((await update({ imageUrls: JSON.stringify([url]) })).status, 400);
    });
}

test("the admin is told when a picture could not be uploaded", async () => {
    const form = makeForm({ stockWas: "5" });
    form.append("images", new Blob([Buffer.from("iVBORw0KGgo=", "base64")], { type: "image/png" }), "mug.png");
    const { status, message, data } = await send("PUT", `/${mug}`, form); // the tests have no Cloudinary keys
    assert.equal(status, 200);
    assert.match(message, /1 of 1 pictures could not be uploaded/);
    assert.equal(data.lostPictures, 1);
});

test("a deleted product leaves the shop but stays in the database", async () => {
    assert.equal((await send("DELETE", `/${mug}`)).status, 200);
    assert.equal((await call("GET", `/public/products/${mug}`)).status, 404);
    assert.equal((await sql("SELECT status FROM products WHERE id = $1", [mug]))[0].status, "archived");
});
