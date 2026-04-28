import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
	getChannelVideos,
	getChannelStats,
} from "../controllers/dashboard.controller.js";

const dashboardRouter = Router();

dashboardRouter.get("/videos", authMiddleware, getChannelVideos);
dashboardRouter.get("/stats", authMiddleware, getChannelStats);

export default dashboardRouter;
