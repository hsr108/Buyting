import { readJsonField } from "./readJsonField.js";

// Turns the admin form into database values, in the order the SQL uses them.
export const readProductBody = (body) => [
    body.category,
    body.name,
    body.description,
    Math.round(body.price * 100), // rupees to paise
    body.discountPercentage || 0,
    body.stock,
    JSON.stringify(readJsonField(body, "features", [])),
    JSON.stringify(readJsonField(body, "specifications", {})),
    JSON.stringify(readJsonField(body, "customizationOptions", []))
];
