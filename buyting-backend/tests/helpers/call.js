import { randomUUID } from "node:crypto";

// Sends one request to the test API. Returns the status, the message and the data.
// Every call gets its own order key, unless the test sends one.
export const call = async (method, path, { token, body, key = randomUUID() } = {}) => {
    const isForm = body instanceof FormData;
    const response = await fetch(`http://localhost:8001/api/v1${path}`, {
        method,
        headers: {
            "Idempotency-Key": key,
            ...(body && !isForm && { "Content-Type": "application/json" }),
            ...(token && { Authorization: `Bearer ${token}` })
        },
        body: isForm ? body : body && JSON.stringify(body)
    });
    const { message, data } = await response.json();
    return { status: response.status, message, data };
};
