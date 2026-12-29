import { ApiResponse } from "../../../utils/ApiResponse.js";

// verifyJWT has just read this user from the database.
export const getUserProfile = (req, res) =>
    res.status(200).json(new ApiResponse(200, req.user, "Profile retrieved successfully"));
