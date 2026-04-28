import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
	deletePlaylist,
	updatePlaylist,
	createPlaylist,
	getUserPlaylists,
	getPlaylistById,
	addVideoToPlaylist,
	deleteVideoToPlaylist
} from "../controllers/playlist.controller.js";
const playlistRouter = Router();

playlistRouter.post("/", authMiddleware, createPlaylist);
playlistRouter.patch("/:playlistId", authMiddleware, updatePlaylist);
playlistRouter.delete("/:playlistId", authMiddleware, deletePlaylist);
playlistRouter.get("/user/:userId", authMiddleware, getUserPlaylists);
playlistRouter.get("/:playlistId", authMiddleware, getPlaylistById);
playlistRouter.patch("/add/:playlistId/:videoId", authMiddleware, addVideoToPlaylist);
playlistRouter.patch("/remove/:playlistId/:videoId", authMiddleware, deleteVideoToPlaylist);

export default playlistRouter;
