// Runs the tests in a separate copy of the API with its own empty database.
//
//   node tests/run.js              all tests
//   node tests/run.js cart order   only cart.test.js and order.test.js
//
// To remove the tests from the project, delete this "tests" folder.
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";

const folder = import.meta.dirname;
const run = (command, ...args) => spawnSync(command, args, { cwd: folder, stdio: "inherit" }).status;

const names = process.argv.slice(2);
const files = names.length
    ? names.map((name) => `${name}.test.js`)
    : readdirSync(folder).filter((file) => file.endsWith(".test.js"));

let status = 1;
try {
    if (run("docker", "compose", "up", "-d", "--build", "--wait", "--quiet-pull") === 0) {
        // One file at a time, because they share one database.
        status = run("node", "--test", "--test-concurrency=1", ...files);
    } else {
        run("docker", "compose", "logs", "api", "--tail", "30");
    }
} finally {
    run("docker", "compose", "down");
}
process.exit(status ?? 1);
