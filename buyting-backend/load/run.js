// Load tests with k6. They use the test copy of the API, never your real data.
//
//   node load/run.js
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addToBag } from "../tests/helpers/addToBag.js";
import { createBuyer } from "../tests/helpers/createBuyer.js";
import { createProduct } from "../tests/helpers/createProduct.js";
import { getStock } from "../tests/helpers/getStock.js";
import { sql } from "../tests/helpers/sql.js";

const PRODUCTS = 10_000;
const data = mkdtempSync(join(tmpdir(), "buyting-load-"));
const docker = (...args) => {
    const { status } = spawnSync("docker", args, { cwd: join(import.meta.dirname, "../tests"), stdio: "inherit" });
    assert.equal(status, 0, `docker ${args[0]} failed`);
};
const k6 = (script, ...options) => docker("run", "--rm", "--network", "buyting-tests_default",
    "-v", `${import.meta.dirname}:/load:ro`, "-v", `${data}:/data:ro`,
    "grafana/k6:2.4.0", "run", "--quiet", ...options, `/load/${script}`);

const browse = (title) => {
    k6("products.js", "--summary-mode=disabled", "-e", "DURATION=15s"); // warm up, not measured
    console.log(`\n##### ${title}`);
    k6("products.js");
};

try {
    docker("compose", "up", "-d", "--build", "--wait", "--quiet-pull");

    await createProduct({ name: "First" });
    await sql(
        `INSERT INTO products (category_id, name, description, price_paise, stock)
         SELECT (SELECT id FROM categories LIMIT 1), 'Product ' || n, 'Made for the load test', 10000 + n, 10
         FROM generate_series(2, $1) AS n`,
        [PRODUCTS]
    );
    await sql("ANALYZE products");
    browse("Product lists WITH Redis");
    docker("compose", "stop", "redis");
    browse("Product lists WITHOUT Redis");
    docker("compose", "start", "redis");

    const product = await createProduct({ name: "Last items", stock: 10 });
    const buyers = await Promise.all(Array.from({ length: 100 }, async (_, i) => {
        const buyer = await createBuyer(`buyer${i}@example.com`);
        await addToBag(buyer.token, product, 1);
        return { ...buyer, key: randomUUID() };
    }));
    writeFileSync(join(data, "buyers.json"), JSON.stringify(buyers));
    console.log("\n##### 100 buyers, 10 items left");
    k6("checkout.js");
    assert.equal(await getStock(product), 0);
    assert.equal((await sql("SELECT count(*)::int AS total FROM orders"))[0].total, 10);
    console.log("The database agrees: 10 orders and 0 items left.");
} catch (error) {
    console.error(error);
    process.exitCode = 1;
}
docker("compose", "down");
rmSync(data, { recursive: true });
process.exit(); // now, or our open database connection complains that the database is gone
