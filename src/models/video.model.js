import mongoose, { Schema } from "mongoose";
const videoSchema = new Schema(
	{
		videoFile: {
			type: String,
			required: true,
		},
		thumbnail: {
			type: String,
			required: true,
		},
		owner: {
			type: Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		title: {
			type: String,
			trim: true,
			required: true,
		},
		description: {
			type: String,
			trim: true,
			required: true,
		},
		duration: {
			type: Number,
			required: true,
		},

		isPublished: {
			type: Boolean,
			default: true,
		},
	},
	{ timestamps: true }
);
const Video = mongoose.model("Video", videoSchema);
export default Video;
