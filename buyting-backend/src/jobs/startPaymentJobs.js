import { razorpay } from "../config/razorpay.js";
import logger from "../utils/logger.js";
import { checkUnpaidOrders } from "./checkUnpaidOrders.js";
import { refundPayments } from "./refundPayments.js";

const EVERY_MINUTE = 60_000;

const run = async () => {
    try {
        await checkUnpaidOrders(); // first, because it can find money that has to go back
        await refundPayments();
    } catch (error) {
        logger.error("The payment jobs failed", { reason: error.message });
    }
    setTimeout(run, EVERY_MINUTE); // after the work is done, so two runs never overlap
};

export const startPaymentJobs = () => {
    if (razorpay) setTimeout(run, EVERY_MINUTE);
};
