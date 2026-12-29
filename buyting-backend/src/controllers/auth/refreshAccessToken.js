import jwt from "jsonwebtoken";
import { pool } from "../../db/postgres.js";
import { userFields } from "../../db/userFields.js";
import { ApiError } from "../../utils/ApiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { startSession } from "../../utils/startSession.js";

export const refreshAccessToken = asyncHandler(async (req, res) => {
    const token = req.body.refreshToken || req.cookies?.refreshToken;
    if (!token) throw new ApiError(401, "Unauthorized request");

    const { _id } = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, { algorithms: ["HS256"] });

    // The token must be the newest one we gave this user.
    const { rows: [user] } = await pool.query(
        `SELECT ${userFields} FROM users WHERE id = $1 AND refresh_token = $2 AND is_active`,
        [_id, token]
    );
    if (!user) throw new ApiError(401, "Please log in again");

    return startSession(res, user, "Access token refreshed");
});
