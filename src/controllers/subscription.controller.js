import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import Subscription from "../models/subscription.model.js";
import User from "../models/user.model.js";

/**
 * desc toggle subscription
 * route /api/v1/subscription/:channelId
 * private
 */
export const toggleSubscription = asyncHandler(async (req, res) => {
	try {
		const { channelId } = req.params;

		if (!channelId) {
			throw new ApiError(400, "ChannelId is required !");
		}

		const channel = await User.findById(channelId);
		if (!channel) {
			throw new ApiError(404, "Channel not found !");
		}

		const subscription = await Subscription.findOne({
			channel: channelId,
			subscriber: req.user?._id,
		});

		if (!subscription) {
			await Subscription.create({
				channel: channelId,
				subscriber: req.user?._id,
			});
			const isSubscribed = true;
			return res
				.status(201)
				.json(
					new ApiResponse(201, { isSubscribed }, "Subscribed successfully !")
				);
		} else {
			await Subscription.findOneAndDelete({
				channel: channelId,
				subscriber: req.user?._id,
			});

			const isSubscribed = false;

			return res
				.status(200)
				.json(
					new ApiResponse(201, { isSubscribed }, "UnSubscribed successfully !")
				);
		}
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc get user channel subscribers
 * route /api/v1/subscription/channel/:channelId
 * private
 */
export const getUserChannelSubscribers = asyncHandler(async (req, res) => {
	try {
		const { channelId } = req.params;

		if (!channelId) {
			throw new ApiError(400, "ChannelId is required !");
		}

		const channel = await User.findById(channelId);
		if (!channel) {
			throw new ApiError(404, "Channel not found !");
		}

		const subscribers = await Subscription.find({
			channel: channelId,
		})
			.populate("channel", "username fullName avatar")
			.populate("subscriber", "username fullName avatar");

		return res
			.status(200)
			.json(
				new ApiResponse(
					200,
					subscribers,
					"Fetch subscribers list of this channel successfully !"
				)
			);
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc get Subscribed Channels
 * route /api/v1/subscription/subscribed/:subscriberId
 * private
 */
export const getSubscribedChannel = asyncHandler(async (req, res) => {
	try {
		const { subscriberId } = req.params;

		if (!subscriberId) {
			throw new ApiError(400, "SubscriberId is required !");
		}

		const subscriber = await User.findById(subscriberId);
		if (!subscriber) {
			throw new ApiError(404, "Subscriber not found !");
		}

		const subscribedTo = await Subscription.find({
			subscriber: subscriberId,
		})
			.populate("channel", "username fullName avatar")
			.populate("subscriber", "username fullName avatar");

		return res
			.status(200)
			.json(
				new ApiResponse(
					200,
					subscribedTo,
					"Fetch subscribed channel list of this channel successfully !"
				)
			);
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});
