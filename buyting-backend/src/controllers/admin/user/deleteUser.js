import { closeAccount } from "../../../db/closeAccount.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ApiResponse } from "../../../utils/ApiResponse.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

export const deleteUser = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (id === req.user._id) throw new ApiError(400, "You cannot delete your own account");

    const isClosed = await closeAccount(id);
    if (!isClosed) throw new ApiError(400, "This user has an open order. Finish or cancel it first.");

    return res.status(200).json(new ApiResponse(200, {}, "User deleted successfully"));
});
