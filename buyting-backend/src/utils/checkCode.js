import { redis } from "../db/redis.js";
import { ApiError } from "./ApiError.js";
import { hashCode } from "./hashCode.js";

const MAX_TRIES = 5;

// Stops with an error unless this is the code we emailed.
export const checkCode = async (email, code) => {
    // Count before checking, so many tries at the same moment cannot pass the limit.
    const tries = await redis.incr(`signup-tries:${email}`);
    await redis.expire(`signup-tries:${email}`, 5 * 60);
    if (tries > MAX_TRIES) throw new ApiError(429, "Too many wrong codes. Please ask for a new code.");

    const saved = await redis.get(`signup-code:${email}`);
    if (!saved) throw new ApiError(400, "This code has expired. Please ask for a new code.");
    if (saved !== hashCode(email, code)) throw new ApiError(400, "Invalid OTP");
};
