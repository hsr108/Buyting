import { pool } from "../../db/postgres.js";
import { redis } from "../../db/redis.js";
import { userFields } from "../../db/userFields.js";
import { ApiError } from "../../utils/ApiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { checkCode } from "../../utils/checkCode.js";
import { sendWelcomeEmail } from "../../utils/emailService.js";
import { startSession } from "../../utils/startSession.js";

export const verifyEmail = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;

    await checkCode(email, otp);
    const signUp = JSON.parse(await redis.get(`signup:${email}`));
    if (!signUp) throw new ApiError(400, "Your sign-up has expired. Please register again.");

    // If the email is already used, the UNIQUE rule stops this and the API answers 409.
    const { rows: [user] } = await pool.query(
        `INSERT INTO users (name, email, password_hash, phone, country_code, email_verified)
         VALUES ($1, $2, $3, $4, $5, true)
         RETURNING ${userFields}`,
        [signUp.name, email, signUp.passwordHash, signUp.phone, signUp.countryCode]
    );

    await redis.del(`signup:${email}`, `signup-code:${email}`, `signup-tries:${email}`);
    sendWelcomeEmail(user.email, user.name); // it handles its own errors

    return startSession(res, user, "Email verified and account created successfully");
});
