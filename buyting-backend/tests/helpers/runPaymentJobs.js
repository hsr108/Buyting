import { exec } from "node:child_process";
import { promisify } from "node:util";

const code = `
    import { checkUnpaidOrders } from "/app/src/jobs/checkUnpaidOrders.js";
    import { refundPayments } from "/app/src/jobs/refundPayments.js";
    await checkUnpaidOrders();
    await refundPayments();
    process.exit();
`.replaceAll("\n", " ").replaceAll('"', "'");

// Does now what the API does every minute. Not execSync, because the fake Razorpay has to answer meanwhile.
export const runPaymentJobs = () =>
    promisify(exec)(`docker compose exec -T api node --input-type=module -e "${code}"`, { cwd: import.meta.dirname + "/.." });
