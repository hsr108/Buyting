import { forgetLists } from "../../../db/forgetLists.js";
import { pool } from "../../../db/postgres.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { deleteFromCloudinary } from "../../../utils/cloudinary.js";
import { readImageUrls } from "../../../utils/readImageUrls.js";
import { readJsonField } from "../../../utils/readJsonField.js";
import { readProductBody } from "../../../utils/readProductBody.js";
import { savedMessage } from "../../../utils/savedMessage.js";
import { uploadProductImages } from "../../../utils/uploadProductImages.js";

export const updateProduct = asyncHandler(async (req, res) => {
    const values = readProductBody(req.body);
    const removed = readJsonField(req.body, "imagesToRemove", []); // positions, such as [0, 2]
    const linked = readImageUrls(req.body);

    const { rows: [current] } = await pool.query("SELECT images FROM products WHERE id = $1", [req.params.id]);
    if (!current) throw new ApiError(404, "Product not found");

    const added = await uploadProductImages(req.files, req.body.name);
    const kept = current.images.filter((_, index) => !removed.includes(index));

    // $6 is the stock in the form, $12 is the stock when the form was opened.
    // Not changed: leave the stock alone, so sales made meanwhile still count.
    // Changed: save the admin's number, but only when nothing was sold meanwhile.
    const { rows: [product] } = await pool.query(
        `UPDATE products
         SET category_id = $1, name = $2, description = $3, price_paise = $4, discount_percent = $5,
             stock = CASE WHEN $6::int = $12::int THEN stock ELSE $6::int END,
             features = $7, specifications = $8, customization_options = $9, images = $10, updated_at = now()
         WHERE id = $11 AND ($6::int = $12::int OR stock = $12::int)
         RETURNING id AS "_id", name`,
        [...values, JSON.stringify([...kept, ...added, ...linked]), req.params.id, req.body.stockWas]
    );
    if (!product) {
        await Promise.all(added.map(({ publicId }) => deleteFromCloudinary(publicId)));
        throw new ApiError(409, "The stock changed while this page was open.");
    }

    // Only after saving, so a failed save never loses a picture.
    const dropped = current.images.filter((_, index) => removed.includes(index));
    await Promise.all(dropped.map(({ publicId }) => deleteFromCloudinary(publicId)));

    const sent = req.files?.length ?? 0;
    await forgetLists();
    return res.status(200).json(
        new ApiResponse(200, { ...product, lostPictures: sent - added.length }, savedMessage("Product updated", sent, added.length))
    );
});
