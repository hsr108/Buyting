import { createHmac } from "node:crypto";

// There are only a million codes, so a plain hash is easy to guess. This one also needs our secret.
export const hashCode = (email, code) =>
    createHmac("sha256", process.env.ACCESS_TOKEN_SECRET).update(`sign-up ${email} ${code}`).digest("hex");
