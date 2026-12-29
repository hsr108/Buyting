import { clearDefaultAddress } from "../../../db/clearDefaultAddress.js";
import { withTransaction } from "../../../db/withTransaction.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const setDefaultAddress = asyncHandler(async (req, res) => {
    await withTransaction(async (client) => {
        await clearDefaultAddress(client, req.user._id);
        const { rowCount } = await client.query(
            "UPDATE addresses SET is_default = true WHERE id = $1 AND user_id = $2",
            [req.params.id, req.user._id]
        );
        // This error undoes the first write too, so the old default stays.
        if (!rowCount) throw new ApiError(404, "Address not found");
    });

    return res.status(200).json(new ApiResponse(200, {}, "Default address changed"));
});
