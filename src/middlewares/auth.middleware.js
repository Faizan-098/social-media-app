import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
const authMiddleware = asyncHandler(async (req, res, next) => {
	try {
		const token = req.cookies?.accessToken;

		if (!token) {
			throw new ApiError(401, "Unauthorized access !");
		}

		const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

		if (!decoded) {
			throw new ApiError(400, "Invalid or expired token !");
		}

		const user = await User.findById(decoded._id).select(
			"-password -refreshToken"
		);
		
		if (!user) {
			throw new ApiError(404, "User does not exists !");
		}

		req.user = user;
		next();
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

export default authMiddleware;
