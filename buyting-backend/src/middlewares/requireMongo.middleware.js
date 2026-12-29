import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";

// Waiting sign-ups are still in MongoDB. Delete this file when they move to Redis (step 8B).
export const requireMongo = (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        throw new ApiError(503, "Sign-up is not available right now. Please try again in a few minutes.");
    }
    next();
};
