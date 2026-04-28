import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import Playlist from "../models/playlist.model.js";
import Video from "../models/video.model.js";

/**
 * desc create playlist
 * route /api/v1/playlists
 * private
 */

export const createPlaylist = asyncHandler(async (req, res) => {
	try {
		const { name, description } = req.body;

		if (!name?.trim() || !description?.trim()) {
			throw new ApiError(400, "Name and Description are required");
		}

		const playlist = await Playlist.create({
			owner: req.user?._id,
			name,
			description,
		});

		await playlist.populate("owner", "username fullName avatar");
		res
			.status(201)
			.json(new ApiResponse(201, playlist, "Playlist created successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc update playlist
 * route /api/v1/playlists/:playlistId
 * private
 */

export const updatePlaylist = asyncHandler(async (req, res) => {
	try {
		const { playlistId } = req.params;

		if (!playlistId) {
			throw new ApiError(400, "PlaylistId is required");
		}

		const { name, description } = req.body;

		if (!name?.trim() || !description?.trim()) {
			throw new ApiError(400, "Name and Description are required !");
		}

		const playlist = await Playlist.findById(playlistId).populate(
			"owner",
			"username fullName avatar"
		);

		if (!playlist) {
			throw new ApiError(404, "Playlist not found !");
		}

		if (playlist.owner?._id.toString() !== req.user?._id.toString()) {
			throw new ApiError(403, "You are not allowed to update this playlist !");
		}

		playlist.name = name;
		playlist.description = description;
		await playlist.save();

		res
			.status(200)
			.json(new ApiResponse(200, playlist, "Playlist updated successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc delete playlist
 * route /api/v1/playlists/:playlistId
 * private
 */

export const deletePlaylist = asyncHandler(async (req, res) => {
	try {
		const { playlistId } = req.params;

		if (!playlistId) {
			throw new ApiError(400, "PlaylistId is required");
		}

		const playlist = await Playlist.findById(playlistId);

		if (!playlist) {
			throw new ApiError(404, "Playlist not found !");
		}

		if (playlist.owner.toString() !== req.user?._id.toString()) {
			throw new ApiError(403, "You are not allowed to update this playlist !");
		}

		await Playlist.findByIdAndDelete(playlistId);

		res
			.status(200)
			.json(new ApiResponse(200, {}, "Playlist deleted successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc get user playlists
 * route /api/v1/playlists
 * private
 */

export const getUserPlaylists = asyncHandler(async (req, res) => {
	try {
		const { userId } = req.params;

		if (!userId) {
			throw new ApiError(400, "userId is required");
		}

		const playlists = await Playlist.find({ owner: userId })
			.populate("owner", "username fullName avatar")
			.populate({
				path: "videos",
				populate: {
					path: "owner",
					select: "username fullName avatar",
				},
			});

		res
			.status(200)
			.json(new ApiResponse(200, playlists, "Fetch playlists successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc get single playlists
 * route /api/v1/playlists/:playlistId
 * private
 */

export const getPlaylistById = asyncHandler(async (req, res) => {
	try {
		const { playlistId } = req.params;
		console.log("playlistId => ", playlistId);
		if (!playlistId) {
			throw new ApiError(400, "PlaylistId is required !");
		}

		const playlist = await Playlist.findById(playlistId)
			.populate("owner", "username fullName avatar")
			.populate({
				path: "videos",
				populate: {
					path: "owner",
					select: "username fullName avatar",
				},
			});
		if (!playlist) {
			throw new ApiError(400, "Playlist not found !");
		}
		res
			.status(200)
			.json(new ApiResponse(200, playlist, "Fetch playlist successfully !"));
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc add video to playlists
 * route /api/v1/playlists/:playlistId/:videoId
 * private
 */

export const addVideoToPlaylist = asyncHandler(async (req, res) => {
	try {
		const playlistId = req.params.playlistId?.trim();
		const videoId = req.params.videoId?.trim();
		if (!playlistId || !videoId) {
			throw new ApiError(400, "PlaylistId and VideoId are required");
		}

		const playlist = await Playlist.findOne({ _id: playlistId });
		const video = await Video.findOne({ _id: videoId });
		if (!playlist || !video) {
			throw new ApiError(404, "Playlist or Vidoe not found !");
		}

		if (
			playlist.owner.toString() !== req.user?._id.toString() ||
			video.owner.toString() !== req.user?._id.toString()
		) {
			throw new ApiError(
				403,
				"You are not allowed to add video in this playlist !"
			);
		}

		if (playlist.videos.includes(videoId)) {
			throw new ApiError(400, "You already added video to this playlist !");
		}

		playlist.videos.push(videoId);
		await playlist.save();

		const updatedPlaylist = await Playlist.findById(playlist._id)
			.populate("owner", "username fullName avatar")
			.populate({
				path: "videos",
				populate: {
					path: "owner",
					select: "username fullName avatar",
				},
			});
		res
			.status(200)
			.json(
				new ApiResponse(
					200,
					updatedPlaylist,
					"Video added to this playlist successfully !"
				)
			);
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});

/**
 * desc add video to playlists
 * route /api/v1/playlists/remove/:playlistId/:videoId
 * private
 */

export const deleteVideoToPlaylist = asyncHandler(async (req, res) => {
	try {
		const playlistId = req.params.playlistId?.trim();
		const videoId = req.params.videoId?.trim();

		if (!playlistId || !videoId) {
			throw new ApiError(400, "PlaylistId and VideoId are required");
		}

		const playlist = await Playlist.findById(playlistId);
		const video = await Video.findById(videoId);
		if (!playlist || !video) {
			throw new ApiError(404, "Playlist or Video not found !");
		}

		if (
			playlist.owner.toString() !== req.user?._id.toString() ||
			video.owner.toString() !== req.user?._id.toString()
		) {
			throw new ApiError(
				403,
				"You are not allowed to add video in this playlist !"
			);
		}

		if (!playlist.videos.includes(videoId)) {
			throw new ApiError(400, "Video already deleted from this playlist !");
		}

		playlist.videos = playlist.videos.filter((vId) => vId.toString() !== videoId.toString());
		await playlist.save();
          
		res
			.status(200)
			.json(
				new ApiResponse(
					200,
					{},
					"Video deleted from this playlist successfully !"
				)
			);
	} catch (error) {
		throw new ApiError(500, error?.message);
	}
});
