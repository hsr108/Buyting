import { forgetLists } from "../../../db/forgetLists.js";
import { pool } from "../../../db/postgres.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { readImageUrls } from "../../../utils/readImageUrls.js";
import { readProductBody } from "../../../utils/readProductBody.js";
import { savedMessage } from "../../../utils/savedMessage.js";
import { uploadProductImages } from "../../../utils/uploadProductImages.js";

export const createProduct = asyncHandler(async (req, res) => {
    const values = readProductBody(req.body);
    const linked = readImageUrls(req.body);
    const uploaded = await uploadProductImages(req.files, req.body.name);

    const { rows: [product] } = await pool.query(
        `INSERT INTO products (category_id, name, description, price_paise, discount_percent, stock,
                               features, specifications, customization_options, images)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING id AS "_id", name`,
        [...values, JSON.stringify([...uploaded, ...linked])]
    );
    const sent = req.files?.length ?? 0;
    await forgetLists();
    return res.status(201).json(
        new ApiResponse(201, { ...product, lostPictures: sent - uploaded.length }, savedMessage("Product created", sent, uploaded.length))
    );
});
