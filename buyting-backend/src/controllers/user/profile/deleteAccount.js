import { closeAccount } from "../../../db/closeAccount.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const deleteAccount = asyncHandler(async (req, res) => {
    const isClosed = await closeAccount(req.user._id);
    if (!isClosed) throw new ApiError(400, "Cannot delete account with pending orders");

    return res.status(200).json(new ApiResponse(200, {}, "Account deleted successfully"));
});
