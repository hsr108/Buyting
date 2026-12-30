import { createHmac, timingSafeEqual } from "node:crypto";

// Only we and Razorpay know the secret, so only Razorpay can make a signature that matches.
export const isSignedBy = (secret, text, signature) => {
    if (!secret) return false;
    const expected = createHmac("sha256", secret).update(text).digest();
    const given = Buffer.from(String(signature), "hex");
    // Takes the same time for every wrong answer, so nobody can guess the signature step by step.
    return given.length === expected.length && timingSafeEqual(given, expected);
};
