import { ApiError } from "./ApiError.js";

// The form carries files, so lists arrive as JSON text. "empty" also says which type is expected.
export const readJsonField = (body, name, empty) => {
    if (!body[name]) return empty;
    let value;
    try {
        value = JSON.parse(body[name]);
    } catch {
        throw new ApiError(400, `Invalid ${name}`);
    }
    if (value === null || typeof value !== "object" || Array.isArray(value) !== Array.isArray(empty)) {
        throw new ApiError(400, `Invalid ${name}`);
    }
    return value;
};
