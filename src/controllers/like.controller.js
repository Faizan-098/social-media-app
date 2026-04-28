import Like from "../models/like.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import Video from "../models/video.model.js";
import Comment from "../models/comment.model.js";
import Tweet from "../models/tweet.model.js";

/**
 * desc toggle video likes
 * route /api/v1/likes/toggle/video/:videoId
 * private
 */

export const toggleVideoLike = asyncHandler(async (req, res) => {
	try {
		const { videoId } = req.params;
		if (!videoId) {
			throw new ApiError(400, "Video id is required !");
		}

		const video = await Video.findById(videoId);
		if (!video) {
			throw new ApiError(404, "Video not found !");
		}

		const like = await Like.findOne({ likeBy: req.user?._id, video: videoId });
		if (!like) {
			await Like.create({
				likeBy: req.user?._id,
				video: videoId,
			});
			return res
				.status(200)
				.json(new ApiResponse(200, {}, "Liked video successfully !"));
		} else {
			await Like.findOneAndDelete({
				likeBy: req.user?._id,
				video: videoId,
			});
			return res
				.status(200)
				.json(new ApiResponse(200, {}, "Unliked video successfully !"));
		}
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc toggle comment likes
 * route /api/v1/likes/toggle/likes/:commentId
 * private
 */

export const toggleCommentLike = asyncHandler(async (req, res) => {
	try {
		const { commentId } = req.params;
		if (!commentId) {
			throw new ApiError(400, "Comment id is required !");
		}

		const comment = await Comment.findById(commentId);
		if (!comment) {
			throw new ApiError(404, "comment not found !");
		}

		const like = await Like.findOne({
			likeBy: req.user?._id,
			comment: commentId,
		});
		if (!like) {
			await Like.create({
				likeBy: req.user?._id,
				comment: commentId,
			});

			return res
				.status(200)
				.json(new ApiResponse(200, {}, "Liked comment successfully !"));
		} else {
			await Like.findOneAndDelete({
				likeBy: req.user?._id,
				comment: commentId,
			});

			return res
				.status(200)
				.json(new ApiResponse(200, {}, "UnLiked comment successfully !"));
		}
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc toggle tweet likes
 * route /api/v1/likes/toggle/likes/:commentId
 * private
 */

export const toggleTweetLike = asyncHandler(async (req, res) => {
	try {
		const { tweetId } = req.params;
		if (!tweetId) {
			throw new ApiError(400, "Tweet id is required !");
		}

		const tweet = await Tweet.findById(tweetId);
		if (!tweet) {
			throw new ApiError(404, "Tweet not found !");
		}

		const like = await Like.findOne({ likeBy: req.user?._id, tweet: tweetId });
		if (!like) {
			await Like.create({
				likeBy: req.user?._id,
				tweet: tweetId,
			});

			return res
				.status(200)
				.json(new ApiResponse(200, {}, "Liked tweet successfully !"));
		} else {
			await Like.findOneAndDelete({
				likeBy: req.user?._id,
				tweet: tweetId,
			});

			return res
				.status(200)
				.json(new ApiResponse(200, {}, "UnLiked tweet successfully !"));
		}
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc get liked videos
 * route /api/v1/likes/videos
 * private
 */

export const getLikedVideos = asyncHandler(async (req, res) => {
	try {
		let likedVideos = await Like.find({ likeBy: req.user?._id }).populate(
			"likeBy",
			"username fullName avatar"
		).populate("video")

		likedVideos = likedVideos.filter((like) => like.video);
		res
			.status(200)
			.json(
				new ApiResponse(200, likedVideos, "Fetch likedVideos successfully !")
			);
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});
