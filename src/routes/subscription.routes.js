import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
	toggleSubscription,
	getUserChannelSubscribers,
	getSubscribedChannel,
} from "../controllers/subscription.controller.js";

const subscriptionRouter = Router();

subscriptionRouter.post("/:channelId", authMiddleware, toggleSubscription);

subscriptionRouter.get(
	"/channel/:channelId",
	authMiddleware,
	getUserChannelSubscribers
);
subscriptionRouter.get(
	"/subscribed/:subscriberId",
	authMiddleware,
	getSubscribedChannel
);

export default subscriptionRouter;
