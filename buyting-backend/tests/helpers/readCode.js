import { execSync } from "node:child_process";

// Emails do not work in the test copy, so the API writes the sign-up code in its log.
export const readCode = (email) => {
    const log = execSync("docker compose logs api", { cwd: import.meta.dirname + "/..", encoding: "utf8" });
    return log.split("\n").filter((line) => line.includes(`Email to ${email} failed`)).pop().match(/code is: (\d{6})/)[1];
};
