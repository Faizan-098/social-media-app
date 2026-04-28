import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * desc health check
 * route /api/v1/healthcheck
 * private
 */
export const healthcheck = asyncHandler(async (req, res) => {
	res.status(200).json(new ApiResponse(200, {}, "Everthing is Ok !"));
});
