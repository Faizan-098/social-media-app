import mongoose, { Schema } from "mongoose";

const subscribtionSchema = new Schema(
	{
		subscriber: {
			type: Schema.Types.ObjectId,
			ref: "User",
		},
		channel: {
			type: Schema.Types.ObjectId,
			ref: "User",
		},
	},
	{ new: true }
);
const Subscribtion = mongoose.model("Subscribtion", subscribtionSchema);
export default Subscribtion;
