import bcrypt from "bcrypt";
import { pool } from "../../db/postgres.js";
import { OTP } from "../../models/otp.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendCode } from "../../utils/sendCode.js";

export const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, phone, countryCode } = req.body;

    const { rowCount } = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
    if (rowCount) {
        throw new ApiError(409, "User with this email already exists");
    }

    // The account is created only after the email is checked. Until then it waits here.
    await OTP.deleteMany({ email });
    await sendCode(new OTP({
        email,
        name,
        password: await bcrypt.hash(password, 10),
        phone,
        countryCode
    }));

    return res.status(201).json(
        new ApiResponse(201, { email }, "Verification OTP sent to your email. Please verify to complete account creation.")
    );
});
