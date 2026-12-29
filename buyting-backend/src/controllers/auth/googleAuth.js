import { pool } from "../../db/postgres.js";
import { userFields } from "../../db/userFields.js";
import { ApiError } from "../../utils/ApiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { verifyGoogleIdToken } from "../../utils/googleAuth.js";
import { startSession } from "../../utils/startSession.js";

export const googleAuth = asyncHandler(async (req, res) => {
    const googleUser = await verifyGoogleIdToken(req.body.idToken);
    if (!googleUser?.email_verified) {
        throw new ApiError(400, "Invalid Google ID token");
    }

    // A new email makes a new account. A known email gets linked to Google.
    const { rows: [user] } = await pool.query(
        `INSERT INTO users (name, email, google_id, avatar, email_verified)
         VALUES ($1, lower($2), $3, $4, true)
         ON CONFLICT (email) DO UPDATE SET
             google_id = COALESCE(users.google_id, excluded.google_id),
             avatar = COALESCE(users.avatar, excluded.avatar)
         RETURNING ${userFields}`,
        [googleUser.name, googleUser.email, googleUser.sub, googleUser.picture]
    );
    if (!user.isActive) {
        throw new ApiError(403, "Account is suspended. Please contact support.");
    }

    return startSession(res, user, "Google authentication successful");
});
