import { addressFields } from "../../../db/addressFields.js";
import { clearDefaultAddress } from "../../../db/clearDefaultAddress.js";
import { withTransaction } from "../../../db/withTransaction.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const updateAddress = asyncHandler(async (req, res) => {
    const { label, street, city, state, postalCode, country, isDefault } = req.body;

    const address = await withTransaction(async (client) => {
        if (isDefault) await clearDefaultAddress(client, req.user._id);
        // "user_id = $2" stops one user from changing another user's address.
        const { rows } = await client.query(
            `UPDATE addresses
             SET label = $3, street = $4, city = $5, state = $6, postal_code = $7, country = $8, is_default = $9
             WHERE id = $1 AND user_id = $2
             RETURNING ${addressFields}`,
            [req.params.id, req.user._id, label, street, city, state, postalCode, country, isDefault]
        );
        if (!rows[0]) throw new ApiError(404, "Address not found");
        return rows[0];
    });

    return res.status(200).json(new ApiResponse(200, address, "Address updated successfully"));
});
