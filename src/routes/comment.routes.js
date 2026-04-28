import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
	getVideoComments,
	addComment,
	updateComment,
    deleteComment
} from "../controllers/comment.controller.js";

const commentRouter = Router();

commentRouter.get("/:videoId", authMiddleware, getVideoComments);
commentRouter.post("/:videoId", authMiddleware, addComment);
commentRouter.patch("/:commentId", authMiddleware, updateComment);
commentRouter.delete("/:commentId", authMiddleware, deleteComment);

export default commentRouter;
