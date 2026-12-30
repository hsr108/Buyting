import { sendEmail } from "./sendEmail.js";

export const sendOTPEmail = (email, otp, name) => sendEmail(email, "Verify Your Account", `
    <h2>Welcome, ${name}!</h2>
    <p>Your account verification code is: <strong>${otp}</strong></p>
    <p>This code will expire in 5 minutes.</p>
`);

export const sendWelcomeEmail = (email, name) => sendEmail(email, "Welcome to Buyting!", `
    <h2>Welcome, ${name || "there"}!</h2>
    <p>Your Buyting account is ready. You can now browse products and place orders.</p>
`);
