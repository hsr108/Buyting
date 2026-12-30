import assert from "node:assert/strict";
import { before, test } from "node:test";
import { call } from "./helpers/call.js";
import { createProduct } from "./helpers/createProduct.js";
import { createUser } from "./helpers/createUser.js";
import { emptyDatabase } from "./helpers/emptyDatabase.js";
import { sql } from "./helpers/sql.js";

let admin, ann;
const get = async (path, token = admin) => call("GET", `/admin/dashboard/${path}`, { token });
// Midnight in India at the start of today, moved by some days and minutes.
const addOrder = (number, status, paise, days = 0, minutes = 0) => sql(
    `INSERT INTO orders (user_id, idempotency_key, order_number, status, payment_method, total_paise, shipping_address, created_at)
     SELECT id, gen_random_uuid(), $1, $2, 'cash_on_delivery', $3, '{}',
            (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + make_interval(days => $4, mins => $5)) AT TIME ZONE 'Asia/Kolkata'
     FROM users WHERE email = 'ann@example.com'`,
    [number, status, paise, days, minutes]
);

before(async () => {
    await emptyDatabase();
    admin = await createUser("admin@example.com", "admin");
    ann = await createUser("ann@example.com");
});

test("an empty shop shows zero, not an error", async () => {
    const { data } = await get("stats");
    assert.deepEqual(data, { revenue: { averageOrderValue: 0 }, recentActivity: { recentOrders: [], lowStockProducts: [] } });
    assert.deepEqual((await get("orders-stats")).data, []);
    assert.deepEqual((await get("revenue-chart")).data, []);
});

test("the chart has 7 Indian days, without unpaid, cancelled and refunded orders", async () => {
    await addOrder("A", "confirmed", 10050);
    await addOrder("B", "delivered", 20000);
    await addOrder("C", "cancelled", 90000);
    await addOrder("D", "refunded", 90000);
    await addOrder("H", "pending", 90000, -6); // an online order that nobody paid
    await addOrder("E", "shipped", 5000, 0, -1); // one minute before midnight: yesterday
    await addOrder("F", "delivered", 7000, -6); // the first minute of the first day
    await addOrder("G", "delivered", 8000, -6, -1); // one minute too old

    const { data } = await get("revenue-chart");
    assert.deepEqual(data.map(({ revenue, orders }) => [revenue, orders]), [[70, 1], [50, 1], [300.5, 2]]);
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
    assert.equal(data.at(-1).date, today);
});

test("orders are counted by status", async () => {
    const { data } = await get("orders-stats");
    assert.deepEqual(Object.fromEntries(data.map(({ status, count }) => [status, count])),
        { confirmed: 1, delivered: 3, shipped: 1, cancelled: 1, refunded: 1, pending: 1 });
});

test("the average leaves out unpaid, cancelled and refunded orders, and the newest orders come first", async () => {
    const { data } = await get("stats");
    assert.equal(data.revenue.averageOrderValue, 100.1); // 500.50 rupees in 5 orders
    assert.equal(data.recentActivity.recentOrders.length, 5);
    assert.equal(data.recentActivity.recentOrders[0].user.name, "Test");
    assert.equal(data.recentActivity.recentOrders.at(-1).status, "shipped");
});

test("only active products with fewer than 10 left are shown, lowest first", async () => {
    await createProduct({ name: "Nine", stock: 9 });
    await createProduct({ name: "Ten", stock: 10 });
    await createProduct({ name: "Zero", stock: 0 });
    const old = await createProduct({ name: "Old", stock: 1 });
    await sql("UPDATE products SET status = 'archived' WHERE id = $1", [old]);

    const { lowStockProducts } = (await get("stats")).data.recentActivity;
    assert.deepEqual(lowStockProducts.map(({ name }) => name), ["Zero", "Nine"]);
});

test("customers cannot see the dashboard", async () => {
    for (const path of ["stats", "orders-stats", "revenue-chart"]) {
        assert.equal((await get(path, ann)).status, 403);
    }
});
