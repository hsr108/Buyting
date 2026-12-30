import { redis } from "../db/redis.js";
import { ApiError } from "../utils/ApiError.js";

// Waiting sign-ups and their codes are in Redis. Everything else in the shop works without it.
export const requireRedis = (req, res, next) => {
    if (redis.status !== "ready") {
        throw new ApiError(503, "Sign-up is not available right now. Please try again in a few minutes.");
    }
    next();
};
