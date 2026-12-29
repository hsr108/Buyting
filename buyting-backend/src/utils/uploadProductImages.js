import { uploadOnCloudinary } from "./cloudinary.js";

// Pictures that fail are left out, so the product itself is still saved.
export const uploadProductImages = async (files = [], productName) => {
    const uploads = await Promise.all(files.map((file) => uploadOnCloudinary(file.path, "products")));
    return uploads.filter(Boolean).map((image) => ({
        url: image.secure_url,
        publicId: image.public_id,
        alt: productName
    }));
};
