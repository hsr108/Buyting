import { ApiError } from "./ApiError.js";
import { readJsonField } from "./readJsonField.js";

const isWebAddress = (url) => typeof url === "string" && url.length <= 2000 && /^https:\/\//i.test(url) && URL.canParse(url);

// Pictures added by web address. Only the address is saved, so there is no publicId to delete later.
export const readImageUrls = (body) => {
    const urls = readJsonField(body, "imageUrls", []);
    if (urls.length > 5 || !urls.every(isWebAddress)) {
        throw new ApiError(400, "Use up to 5 picture addresses that start with https://");
    }
    return urls.map((url) => ({ url, alt: body.name }));
};
