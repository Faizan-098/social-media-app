import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import uploadOnCloudinary from "../utils/cloudinary.js";
import Subscription from "../models/subscription.model.js";
import jwt from "jsonwebtoken";

/**
 * desc register user
 * route /api/v1/users/register
 * public
 */
export const registerController = asyncHandler(async (req, res) => {
	try {
		// Recieves payload from client side
		// Validates payload
		// Check user already registered with same email or username
		// Check for files , and avatar must be
		// Upload files on cloudinary
		// Check files uploaded on cloudinary
		// Create new user with payload and files
		// create response

		const { username, email, fullName, password } = req.body;

		if (
			!username?.trim() ||
			!email?.trim() ||
			!fullName?.trim() ||
			!password?.trim()
		) {
			throw new ApiError(400, "All fields are required !");
		}

		const isUserExists = await User.findOne({
			$or: [{ username }, { email }],
		});

		if (isUserExists) {
			throw new ApiError(
				409,
				"User already registered with same username or email !"
			);
		}

		const avatar = req.files?.avatar[0]?.path;

		let coverImage;
		if (req.files && req.files?.coverImage) {
			coverImage = req.files.coverImage[0].path;
		}

		if (!avatar) {
			throw new ApiError(400, "Avatar is required !");
		}

		const avatarResponse = await uploadOnCloudinary(avatar);
		const coverImageResponse = await uploadOnCloudinary(coverImage);

		if (!avatarResponse) {
			throw new ApiError(500, "Something went wrong while registering !");
		}

		const user = await User.create({
			username,
			email,
			fullName,
			password,
			avatar: avatarResponse?.secure_url || "",
			coverImage: coverImageResponse?.secure_url || "",
		});

		const createdUser = await User.findById(user._id).select(
			"-password -refreshToken"
		);

		res
			.status(200)
			.json(new ApiResponse(201, createdUser, "User created successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc login user
 * route /api/v1/users/login
 * public
 */
export const loginController = asyncHandler(async (req, res) => {
	try {
		// receive payload from body
		// validate payload
		// check user exists with same email
		// compare password
		// generate access and refresh tokens
		// save refresh token in Db
		// set tokens in cookie
		// send response

		const { email, password } = req.body;

		if (!email || !password) {
			throw new ApiError(400, "All fields are required !");
		}

		const isUserExists = await User.findOne({ email }).select("+password");

		if (!isUserExists) {
			throw new ApiError(404, "Invalid credentials !");
		}

		const isMatch = await isUserExists.isPasswordCorrect(password);

		if (!isMatch) {
			throw new ApiError(404, "Invalid credentials !");
		}

		const accessToken = isUserExists.generateAccessToken();
		const refreshToken = isUserExists.generateRefreshToken();
		isUserExists.refreshToken = refreshToken;
		await isUserExists.save();

		res.cookie("accessToken", accessToken, {
			httpOnly: true,
			sameSite: "strict",
			secure: process.env.NODE_ENV === "production",
			maxAge: 1 * 24 * 60 * 60 * 1000,
		});

		res.cookie("refreshToken", refreshToken, {
			httpOnly: true,
			sameSite: "strict",
			secure: process.env.NODE_ENV === "production",
			maxAge: 7 * 24 * 60 * 60 * 1000,
		});

		const data = await User.findById(isUserExists._id).select(
			"-password -refreshToken"
		);
		res
			.status(200)
			.json(new ApiResponse(200, data, "User loggedIn Successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc logout user
 * route /api/v1/users/logout
 * private
 */
export const logoutController = asyncHandler(async (req, res) => {
	try {
		// get the user payload from req
		// clear refreshToken
		// clear cookie

		const userId = req?.user?._id;

		const user = await User.findByIdAndUpdate(
			userId,
			{
				$set: {
					refreshToken: "",
				},
			},
			{ new: true }
		);

		res.clearCookie("accessToken");
		res.clearCookie("refreshToken");

		res
			.status(200)
			.json(new ApiResponse(200, {}, "User logout successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc refresh access token
 * route /api/v1/users/refresh-access-token
 * public
 */
export const refreshAccessToken = asyncHandler(async (req, res) => {
	try {
		// Get the refersh token from cookies
		// verify and decode the token
		// check user authorized
		// generate access and refresh token
		// set refreshToken in db
		// set accessToken and refreshToken in cookies
		// send response
		const incomingRefreshToken = req?.cookies?.refreshToken;

		if (!incomingRefreshToken) {
			throw new ApiError(401, "Unauthorized access !");
		}

		const decoded = jwt.verify(
			incomingRefreshToken,
			process.env.REFRESH_TOKEN_SECRET
		);

		if (!decoded) {
			throw new ApiError(400, "Invalid or expired token !");
		}

		const user = await User.findById(decoded?._id);
		if (!user) {
			throw new ApiError(404, "User does not exists !");
		}

		const accessToken = user.generateAccessToken();
		const refreshToken = user.generateRefreshToken();

		user.refreshToken = refreshToken;
		await user.save();

		res.cookie("accessToken", accessToken, {
			httpOnly: true,
			sameSite: "strict",
			secure: process.env.NODE_ENV === "production",
			maxAge: 1 * 24 * 60 * 60 * 1000,
		});

		res.cookie("refreshToken", refreshToken, {
			httpOnly: true,
			sameSite: "strict",
			secure: process.env.NODE_ENV === "production",
			maxAge: 7 * 24 * 60 * 60 * 1000,
		});

		res
			.status(200)
			.json(new ApiResponse(200, "Refresh access token successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc change password
 * route /api/v1/users/change-password
 * private
 */
export const changePassword = asyncHandler(async (req, res) => {
	try {
		// get the old and new password from body
		// find user
		// compare old password
		// update new password
		// send response

		const { oldPassword, newPassword } = req.body;

		if (!oldPassword || !newPassword) {
			throw new ApiError(400, "Old and New password are required !");
		}

		const user = await User.findById(req.user?._id);

		const isMatch = await user.isPasswordCorrect(oldPassword);

		if (!isMatch) {
			throw new ApiError(400, "Old password is not valid !");
		}

		user.password = newPassword;
		await user.save();

		res
			.status(200)
			.json(new ApiResponse(200, "Password changed successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc get current user
 * route /api/v1/users/get-current-user
 * private
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
	try {
		res
			.status(200)
			.json(new ApiResponse(200, req?.user, "Get current user Successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc update user details
 * route /api/v1/users/update-user
 * private
 */
export const updateCurrentUser = asyncHandler(async (req, res) => {
	try {
		// get the payload from body
		// validate its
		//find user and update the details

		const { fullName } = req.body;

		if (!fullName) {
			throw new ApiError(400, "All fields are required !");
		}

		const user = await User.findByIdAndUpdate(
			req.user?._id,
			{
				$set: {
					fullName,
				},
			},
			{ new: true }
		).select("-password -refreshToken");

		res
			.status(200)
			.json(new ApiResponse(200, user, "User updated Successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc update avatar image
 * route /api/v1/users/avatar
 * private
 */
export const updateAvatar = asyncHandler(async (req, res) => {
	try {
		// get avatar from file
		// check avatar
		// upload on cloudinary
		// update in db
		// send response
		const avatarPath = req.file?.path;

		if (!avatarPath) {
			throw new ApiError(400, "Avatar image is required !");
		}

		const avatar = await uploadOnCloudinary(avatarPath);
		if (!avatar) {
			throw new ApiError(500, "Something went wrong while avatar uploading !");
		}

		const user = await User.findByIdAndUpdate(
			req.user?._id,
			{
				$set: {
					avatar: avatar?.secure_url,
				},
			},
			{ new: true }
		).select("-password -refreshToken");

		res
			.status(200)
			.json(new ApiResponse(200, user, "Avatar image updated Successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc update cover image
 * route /api/v1/users/cover-image
 * private
 */
export const updateCoverImage = asyncHandler(async (req, res) => {
	try {
		// get coverImage from file
		// check coverImage
		// upload on cloudinary
		// update in db
		// send response
		const coverImagePath = req.file?.path;

		if (!coverImagePath) {
			throw new ApiError(400, "cover image is required !");
		}

		const coverImage = await uploadOnCloudinary(coverImagePath);
		if (!coverImage) {
			throw new ApiError(
				500,
				"Something went wrong while cover image uploading !"
			);
		}

		const user = await User.findByIdAndUpdate(
			req.user?._id,
			{
				$set: {
					coverImage: coverImage?.secure_url,
				},
			},
			{ new: true }
		).select("-password -refreshToken");

		res
			.status(200)
			.json(new ApiResponse(200, user, "cover image updated Successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc getChannelProfile
 * route /api/v1/users/get-channel-getChannelProfile
 * private
 */
export const getChannelProfile = asyncHandler(async (req, res) => {
	try {
		// get the channel Id from params
		// validate channelId
		// find the channel by Id
		// validate channel
		// find and count all subscribers and find count all subscribedTo and isSubscribed
		// send response
		const channelId = req.params?.channelId;

		if (!channelId) {
			throw new ApiError(400, "ChannelId is required !");
		}

		const channel = await User.findById(channelId).select(
			"-password -refreshToken"
		);

		if (!channel) {
			throw new ApiError(404, "Channel not found !");
		}

		const countSubscribers = await Subscription.countDocuments({
			channel: channelId,
		});

		const countSubscribedTo = await Subscription.countDocuments({
			subscriber: channelId,
		});

		const isSubscribed = await Subscription.findOne({
			channel: channelId,
			subscriber: req.user?._id,
		});

		const data = {
			...channel.toObject(),
			subscribers: countSubscribers,
			subscribedTo: countSubscribedTo,
			isSubscribed: isSubscribed ? true : false,
		};

		res
			.status(200)
			.json(new ApiResponse(200, data, "Get user channel successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});
