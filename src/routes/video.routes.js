import { Router } from "express";
import upload from "../middlewares/multer.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
	getAllVideos,
	publishVideo,
	getVideoById,
	updateVideo,
	deleteVideo,
	togglePublishStatus,
} from "../controllers/video.controller.js";
const videoRouter = Router();

videoRouter.post(
	"/",
	authMiddleware,
	upload.fields([
		{
			name: "videoFile",
			maxCount: 1,
		},
		{
			name: "thumbnail",
			maxCount: 1,
		},
	]),
	publishVideo
);

videoRouter.get("/:videoId", authMiddleware, getVideoById);
videoRouter.patch(
	"/:videoId",
	authMiddleware,
	upload.single("thumbnail"),
	updateVideo
);

videoRouter.delete("/:videoId", authMiddleware, deleteVideo);
videoRouter.get("/", authMiddleware, getAllVideos);
videoRouter.patch(
	"/toggle/publish/:videoId",
	authMiddleware,
	togglePublishStatus
);
export default videoRouter;
