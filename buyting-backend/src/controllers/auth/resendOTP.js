import { OTP } from "../../models/otp.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendCode } from "../../utils/sendCode.js";

export const resendOTP = asyncHandler(async (req, res) => {
    const signUp = await OTP.findOne({ email: req.body.email });
    if (!signUp) {
        throw new ApiError(400, "Registration session expired or not found. Please register again.");
    }

    await sendCode(signUp);
    return res.status(200).json(new ApiResponse(200, {}, "Verification OTP code resent successfully"));
});
