import jwt from "jsonwebtoken";
import { pool } from "../db/postgres.js";
import { userFields } from "../db/userFields.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    if (!token) throw new ApiError(401, "Unauthorized request");

    // A bad or old token throws here. error.middleware.js turns it into a 401.
    const { _id } = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, { algorithms: ["HS256"] });

    const { rows: [user] } = await pool.query(`SELECT ${userFields} FROM users WHERE id = $1`, [_id]);
    if (!user) throw new ApiError(401, "Invalid access token");
    if (!user.isActive) throw new ApiError(403, "Account is suspended. Please contact support.");

    req.user = user;
    next();
});
