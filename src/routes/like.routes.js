import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {toggleVideoLike,toggleCommentLike,toggleTweetLike,getLikedVideos} from "../controllers/like.controller.js"

const likeRouter = Router();

likeRouter.post("/toggle/video/:videoId", authMiddleware, toggleVideoLike);
likeRouter.post("/toggle/comment/:commentId", authMiddleware, toggleCommentLike);
likeRouter.post("/toggle/tweet/:tweetId", authMiddleware, toggleTweetLike);
likeRouter.get("/videos", authMiddleware, getLikedVideos);


export default likeRouter;
