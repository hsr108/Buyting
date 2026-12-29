import { ApiError } from "./ApiError.js";
import { generateOTP, sendOTPEmail } from "./emailService.js";

// Puts a new code in the waiting sign-up, saves it and emails it.
export const sendCode = async (signUp) => {
    signUp.otp = generateOTP();
    await signUp.save();

    if (await sendOTPEmail(signUp.email, signUp.otp, signUp.name)) {
        console.log("Code email accepted by the mail server");
        return;
    }
    if (process.env.NODE_ENV === "production") {
        throw new ApiError(500, "Failed to send verification email");
    }
    console.warn(`[DEV MODE] Email to ${signUp.email} failed. The code is: ${signUp.otp}`);
};
