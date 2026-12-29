import bcrypt from "bcrypt";
import { call } from "./call.js";
import { sql } from "./sql.js";

export const PASSWORD = "Test@1234";
const hash = bcrypt.hashSync(PASSWORD, 4);

// Adds a user, logs in and returns the login token.
export const createUser = async (email, role = "user") => {
    await sql(
        "INSERT INTO users (name, email, password_hash, role, email_verified) VALUES ('Test', $1, $2, $3, true)",
        [email, hash, role]
    );
    const { data } = await call("POST", "/auth/login", { body: { email, password: PASSWORD } });
    return data.accessToken;
};
