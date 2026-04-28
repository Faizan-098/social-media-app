import mongoose, { Schema } from "mongoose";

const tweetSchema = new Schema(
	{
		content: {
			type: String,
			trim: true,
			required: true,
		},
		owner: {
			type: Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
	},
	{ timestamps: true }
);

const Tweet = mongoose.model("Tweet", tweetSchema);
export default Tweet;
