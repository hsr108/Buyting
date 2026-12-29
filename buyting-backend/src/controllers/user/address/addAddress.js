import { addressFields } from "../../../db/addressFields.js";
import { clearDefaultAddress } from "../../../db/clearDefaultAddress.js";
import { withTransaction } from "../../../db/withTransaction.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const addAddress = asyncHandler(async (req, res) => {
    const { label, street, city, state, postalCode, country, isDefault } = req.body;

    const address = await withTransaction(async (client) => {
        if (isDefault) await clearDefaultAddress(client, req.user._id);
        const { rows } = await client.query(
            `INSERT INTO addresses (user_id, label, street, city, state, postal_code, country, is_default)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING ${addressFields}`,
            [req.user._id, label, street, city, state, postalCode, country, isDefault]
        );
        return rows[0];
    });

    return res.status(201).json(new ApiResponse(201, address, "Address added successfully"));
});
