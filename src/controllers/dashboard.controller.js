import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import Video from "../models/video.model.js";
import User from "../models/user.model.js";
import Like from "../models/like.model.js";
import Tweet from "../models/tweet.model.js";
import Playlist from "../models/playlist.model.js";
import Comment from "../models/comment.model.js";
import Subscription from "../models/subscription.model.js";

/**
 * desc get all videos uploaded by user
 * route /api/v1/dashboard/videos
 * private
 */
export const getChannelVideos = asyncHandler(async (req, res) => {
	try {
		const videos = await Video.find({ owner: req?.user?._id }).populate(
			"owner",
			"username fullName avatar"
		);

		return res
			.status(200)
			.json(new ApiResponse(201, videos, "UnSubscribed successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc get channel stats
 * route /api/v1/dashboard/stats
 * private
 */
export const getChannelStats = asyncHandler(async (req, res) => {
	try {
		const videosCount = await Video.countDocuments({ owner: req.user?._id });
		const likesCount = await Like.countDocuments({ likeBy: req.user?._id });
		const commentsCount = await Comment.countDocuments({
			owner: req.user?._id,
		});
		const subscribersCount = await Subscription.countDocuments({
			channel: req.user?._id,
		});
		const subscribedToCount = await Subscription.countDocuments({
			subscriber: req.user?._id,
		});
		const playlistsCount = await Playlist.countDocuments({
			owner: req.user._id,
		});
		const tweetsCount = await Tweet.countDocuments({
			owner: req.user._id,
		});

		const stats = {
			likes: likesCount,
			comments: commentsCount,
			videos: videosCount,
			subscribers: subscribersCount,
			subscribedTo: subscribedToCount,
			tweets: tweetsCount,
			playlists: playlistsCount,
		};

		return res
			.status(200)
			.json(new ApiResponse(200, stats, "Fetch stats successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});
