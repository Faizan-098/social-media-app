import cloudinary from "../utils/cloudinary.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import Video from "../models/video.model.js";

/**
 * desc get all videos
 * route /api/v1/videos
 * private
 */
export const getAllVideos = asyncHandler(async (req, res) => {
	try {
		let { page = 1, limit = 2, sortType, query } = req.query;

		// pagination
		const skip = (page - 1) * limit;

		// sortType
		let sort;
		if (sortType === "newest") {
			sort = {
				createdAt: -1,
			};
		} else {
			sort = {
				createdAt: 1,
			};
		}

		// query
		let filter = {};
		if (query) {
			filter.$or = [
				{ title: { $regex: query, $options: "i" } },
				{ description: { $regex: query, $options: "i" } },
			];
		}

		const videos = await Video.find({
			owner: req.user?._id,
			...filter,
		}).populate("owner", "username fullName avatar");

		return res
			.status(200)
			.json(new ApiResponse(200, videos, "Fetch all videos successfully"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc publish video
 * route /api/v1/videos
 * private
 */

export const publishVideo = asyncHandler(async (req, res) => {
	const { title, description } = req.body;

	// 1. Validate input
	if (!title?.trim() || !description?.trim()) {
		throw new ApiError(400, "Title and description are required");
	}

	// 2. Extract files safely
	const videoFilePath = req.files?.videoFile?.[0]?.path;
	const thumbnailPath = req.files?.thumbnail?.[0]?.path;

	if (!videoFilePath || !thumbnailPath) {
		throw new ApiError(400, "Video and thumbnail are required");
	}

	// 3. Upload to Cloudinary
	const videoUpload = await cloudinary(videoFilePath, {
		resource_type: "video",
	});

	if (!videoUpload) {
		throw new ApiError(500, "Video upload failed");
	}

	const thumbnailUpload = await cloudinary(thumbnailPath, {
		resource_type: "image",
	});

	if (!thumbnailUpload) {
		throw new ApiError(500, "Thumbnail upload failed");
	}

	// 4. Create DB entry
	let video = await Video.create({
		owner: req.user._id,
		title,
		description,
		videoFile: videoUpload.secure_url,
		thumbnail: thumbnailUpload.secure_url,
		duration: videoUpload.duration,
	});
	video = video.populate("owner", "username fullName avatar");

	// 5. Response
	return res
		.status(201)
		.json(new ApiResponse(201, video, "Video published successfully"));
});

/**
 * desc get video by id
 * route /api/v1/videos/:videoId
 * private
 */
export const getVideoById = asyncHandler(async (req, res) => {
	try {
		const { videoId } = req.params;

		if (!videoId) {
			throw new ApiError(400, "video id is required !");
		}

		const video = await Video.findById(videoId).populate(
			"owner",
			"username fullName avatar"
		);
		if (!video) {
			throw new ApiError(404, "Video not found !");
		}

		res
			.status(200)
			.json(new ApiResponse(200, video, "Fetch single video successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc update video by id
 * route /api/v1/videos/:videoId
 * private
 */
export const updateVideo = asyncHandler(async (req, res) => {
	try {
		const { videoId } = req.params;
		const { title, description } = req.body;

		if (!videoId) {
			throw new ApiError(400, "video id is required !");
		}

		if (!title?.trim() || !description?.trim()) {
			throw new ApiError(400, "Title and Description are required !");
		}

		const video = await Video.findById(videoId).populate(
			"owner",
			"username fullName avatar"
		);

		if (!video) {
			throw new ApiError(400, "Video not found !");
		}

		if (video.owner?._id.toString() !== req.user?._id.toString()) {
			throw new ApiError(403, "You are not allowed to update this video !");
		}

		let thumbnailUrl = video.thumbnail;
		if (req?.file?.path) {
			const uploadOnCloudinary = await cloudinary(req.file.path);

			if (!uploadOnCloudinary) {
				throw new ApiError(
					400,
					"Something went wrong whole uploading on cloudinary !"
				);
			}

			thumbnailUrl = uploadOnCloudinary?.secure_url;
		}

		video.title = title;
		video.description = description;
		video.thumbnail = thumbnailUrl;
		await video.save();

		res
			.status(200)
			.json(new ApiResponse(200, video, "Video updated successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc delete video by id
 * route /api/v1/videos/:videoId
 * private
 */
export const deleteVideo = asyncHandler(async (req, res) => {
	try {
		const { videoId } = req.params;

		if (!videoId) {
			throw new ApiError(400, "video id is required !");
		}

		const video = await Video.findById(videoId);
		if (!video) {
			throw new ApiError(400, "Video not found !");
		}

		if (video.owner.toString() !== req.user?._id.toString()) {
			throw new ApiError(403, "You are not allowed to delete this video !");
		}

		await Video.findByIdAndDelete(videoId);

		res
			.status(200)
			.json(new ApiResponse(200, {}, "Video deleted successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc toggle publish status video by id
 * route /api/v1/toggle/publish/:videoId
 * private
 */

export const togglePublishStatus = asyncHandler(async (req, res) => {
	try {
		const { videoId } = req.params;

		if (!videoId) {
			throw new ApiError(400, "video id is required !");
		}

		const video = await Video.findById(videoId).populate(
			"owner",
			"username fullName avatar"
		);
		
		if (!video) {
			throw new ApiError(400, "Video not found !");
		}

		if (video.owner?._id.toString() !== req.user?._id.toString()) {
			throw new ApiError(403, "You are not allowed to changed this status !");
		}

		video.isPublished = video.isPublished === true ? false : true;
		await video.save();

		res
			.status(200)
			.json(new ApiResponse(200, video, "Status changed successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});
