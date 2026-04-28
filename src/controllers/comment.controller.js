import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import Video from "../models/video.model.js";
import Comment from "../models/comment.model.js";
import Tweet from "../models/tweet.model.js";
import Like from "../models/like.model.js";

/**
 * desc get video comments
 * route /api/v1/comments
 * private
 */
export const getVideoComments = asyncHandler(async (req, res) => {
	try {
		const { videoId } = req.params;

		if (!videoId) {
			throw new ApiError(400, "VideoId is required !");
		}

		const video = await Video.findById(videoId);
		if (!video) {
			throw new ApiError(404, "Video not found !");
		}

		const { page = 1, limit = 5 } = req.query;

		// pagination
		const skip = (page - 1) * limit;

		const comments = await Comment.find({ video: videoId })
			.skip(skip)
			.limit(limit)
			.populate("owner", "username fullName avatar");

		res
			.status(200)
			.json(
				new ApiResponse(200, comments, "Fetch all comments successfully !")
			);
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc add video comment
 * route /api/v1/comments/:videoId
 * private
 */
export const addComment = asyncHandler(async (req, res) => {
	try {
		const { videoId } = req.params;
		if (!videoId) {
			throw new ApiError(400, "Video id is required !");
		}

		const video = await Video.findById(videoId);
		if (!video) {
			throw new ApiError(404, "Video not found !");
		}

		const { content } = req.body;
		if (!content?.trim()) {
			throw new ApiError(400, "Content is required !");
		}

		let createComment = await Comment.create({
			owner: req.user?._id,
			video: videoId,
			content,
		});

		// createComment = createComment.populate("owner", "username fullName avatar");

		res
			.status(201)
			.json(
				new ApiResponse(201, createComment, "Comment created successfully !")
			);
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc update video comment
 * route /api/v1/comments/:commentId
 * private
 */

export const updateComment = asyncHandler(async (req, res) => {
	try {
		const { commentId } = req.params;

		if (!commentId) {
			throw new ApiError(400, "Comment id is required !");
		}

		const { content } = req.body;

		if (!content?.trim()) {
			throw new ApiError(400, "Content is required !");
		}

		const comment = await Comment.findById(commentId).populate(
			"owner",
			"username fullName avatar"
		);
		
		if (!comment) {
			throw new ApiError(404, "Comment not found !");
		}

		if (comment.owner?._id.toString() !== req.user?._id.toString()) {
			throw new ApiError(403, "You are not allowed to update this comment !");
		}

		comment.content = content;
		await comment.save();

		res
			.status(200)
			.json(new ApiResponse(200, comment, "Comment updated successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc delete video comment
 * route /api/v1/comments/:commentId
 * private
 */

export const deleteComment = asyncHandler(async (req, res) => {
	try {
		const { commentId } = req.params;

		if (!commentId) {
			throw new ApiError(400, "Comment id is required !");
		}

		const comment = await Comment.findById(commentId);
		if (!comment) {
			throw new ApiError(404, "Comment not found !");
		}

		if (comment.owner.toString() !== req.user?._id.toString()) {
			throw new ApiError(403, "You are not allowed to update this comment !");
		}

		await Comment.findByIdAndDelete(commentId);

		res
			.status(200)
			.json(new ApiResponse(200, {}, "Comment deleted successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});
