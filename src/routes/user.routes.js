import { Router } from "express";
import upload from "../middlewares/multer.middleware.js";
import {
	changePassword,
	getChannelProfile,
	getCurrentUser,
	loginController,
	logoutController,
	refreshAccessToken,
	registerController,
	updateAvatar,
	updateCoverImage,
	updateCurrentUser,
} from "../controllers/user.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const userRouter = Router();

userRouter.post(
	"/register",
	upload.fields([
		{
			name: "avatar",
			maxCount: 1,
		},
		{
			name: "coverImage",
			maxCount: 1,
		},
	]),
	registerController
);
userRouter.post("/login", loginController);
userRouter.post("/refresh-access-token", refreshAccessToken);

//! Secured routes
userRouter.post("/logout", authMiddleware, logoutController);
userRouter.get("/get-current-user", authMiddleware, getCurrentUser);
userRouter.patch("/change-password", authMiddleware, changePassword);
userRouter.patch(
	"/avatar",
	authMiddleware,
	upload.single("avatar"),
	updateAvatar
);
userRouter.patch(
	"/cover-image",
	authMiddleware,
	upload.single("coverImage"),
	updateCoverImage
);
userRouter.patch("/update-user", authMiddleware, updateCurrentUser);

userRouter.get("/get-channel-profile/:channelId",authMiddleware,getChannelProfile)
export default userRouter;
