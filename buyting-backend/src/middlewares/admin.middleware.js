import { ApiError } from "../utils/ApiError.js";

// Use after verifyJWT, which has just read the user and role from the database.
export const verifyAdmin = (req, res, next) => {
    if (req.user?.role !== "admin") {
        throw new ApiError(403, "Forbidden: Admin access required");
    }
    next();
};
