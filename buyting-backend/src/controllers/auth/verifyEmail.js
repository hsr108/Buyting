import { pool } from "../../db/postgres.js";
import { userFields } from "../../db/userFields.js";
import { OTP } from "../../models/otp.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendWelcomeEmail } from "../../utils/emailService.js";
import { startSession } from "../../utils/startSession.js";

export const verifyEmail = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;

    const signUp = await OTP.findOne({ email });
    if (!signUp) throw new ApiError(400, "OTP expired or not found");
    if (!signUp.verifyOTP(otp)) throw new ApiError(400, "Invalid OTP");

    // If the email is already used, the UNIQUE rule stops this and the API answers 409.
    const { rows: [user] } = await pool.query(
        `INSERT INTO users (name, email, password_hash, phone, country_code, email_verified)
         VALUES ($1, $2, $3, $4, $5, true)
         RETURNING ${userFields}`,
        [signUp.name, signUp.email, signUp.password, signUp.phone, signUp.countryCode]
    );

    await signUp.deleteOne();
    sendWelcomeEmail(user.email, user.name); // it handles its own errors

    return startSession(res, user, "Email verified and account created successfully");
});
