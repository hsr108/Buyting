import { randomInt } from "node:crypto";
import { redis } from "../db/redis.js";
import { ApiError } from "./ApiError.js";
import { sendOTPEmail } from "./emailService.js";
import { hashCode } from "./hashCode.js";

// Makes a new code, keeps its hash for 5 minutes and emails it. The old code stops working.
export const sendCode = async (email, name) => {
    const code = String(randomInt(1_000_000)).padStart(6, "0");
    await redis.set(`signup-code:${email}`, hashCode(email, code), "EX", 5 * 60);
    await redis.del(`signup-tries:${email}`);

    if (await sendOTPEmail(email, code, name)) {
        console.log("Code email accepted by the mail server");
        return;
    }
    if (process.env.NODE_ENV === "production") {
        throw new ApiError(500, "Failed to send verification email");
    }
    console.warn(`[DEV MODE] Email to ${email} failed. The code is: ${code}`);
};
