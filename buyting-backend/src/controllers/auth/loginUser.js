import bcrypt from "bcrypt";
import { pool } from "../../db/postgres.js";
import { userFields } from "../../db/userFields.js";
import { ApiError } from "../../utils/ApiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { startSession } from "../../utils/startSession.js";

export const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const { rows: [found] } = await pool.query(
        `SELECT ${userFields}, password_hash FROM users WHERE email = $1`,
        [email]
    );
    if (!found) throw new ApiError(401, "Invalid credentials");

    // Take the hash out, so it is not sent to the browser.
    const { password_hash: passwordHash, ...user } = found;
    if (!passwordHash) {
        throw new ApiError(400, "This account was registered with Google. Please use Google sign-in.");
    }
    if (!(await bcrypt.compare(password, passwordHash))) {
        throw new ApiError(401, "Invalid credentials");
    }
    if (!user.isActive) {
        throw new ApiError(403, "Account is suspended. Please contact support.");
    }

    return startSession(res, user, "Login successful");
});
