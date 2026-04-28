import Tweet from "../models/tweet.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * desc create tweet
 * route /api/v1/tweets
 * private
 */

export const createTweet = asyncHandler(async (req, res) => {
	try {
		const { content } = req.body;
		if (!content?.trim) {
			throw new ApiError(400, "Tweet is required !");
		}

		let tweet = await Tweet.create({
			content,
			owner: req.user?._id,
		});

		tweet = tweet.populate("owner", "username fullName avatar");

		res
			.status(201)
			.json(new ApiResponse(201, tweet, "Tweet created successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc update tweet
 * route /api/v1/tweets/:tweetId
 * private
 */
export const updateTweet = asyncHandler(async (req, res) => {
	try {
		const { tweetId } = req.params;

		if (!tweetId) {
			throw new ApiError(400, "Tweet id is required !");
		}

		const { content } = req.body;

		if (!content?.trim()) {
			throw new ApiError(400, "Content is required !");
		}

		const tweet = await Tweet.findById(tweetId).populate(
			"owner",
			"username fullName avatar"
		);
		if (!tweet) {
			throw new ApiError(400, "Tweet not found !");
		}

		if (tweet.owner?._id.toString() !== req.user?._id.toString()) {
			throw new ApiError(403, "You are not allowed to update this tweet !");
		}

		tweet.content = content;
		await tweet.save();

		res
			.status(200)
			.json(new ApiResponse(200, tweet, "Tweet updated successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc delete tweet
 * route /api/v1/tweets/:tweetId
 * private
 */
export const deleteTweet = asyncHandler(async (req, res) => {
	try {
		const { tweetId } = req.params;

		if (!tweetId) {
			throw new ApiError(400, "Tweet id is required !");
		}

		const tweet = await Tweet.findById(tweetId);
		if (!tweet) {
			throw new ApiError(400, "Tweet not found !");
		}

		if (tweet?.owner.toString() !== req.user?._id.toString()) {
			throw new ApiError(403, "You are not allowed to update this tweet !");
		}

		await Tweet.findByIdAndDelete(tweetId);

		res
			.status(200)
			.json(new ApiResponse(200, tweet, "Tweet deleted successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc get user tweet
 * route /api/v1/tweets
 * private
 */
export const getUserTweet = asyncHandler(async (req, res) => {
	try {
		const tweets = await Tweet.find({ owner: req.user?._id }).populate(
			"owner",
			"username fullName avatar"
		);
		res
			.status(200)
			.json(new ApiResponse(200, tweets, "Fetch tweets successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});
