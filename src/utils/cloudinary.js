import { v2 as cloudinary } from "cloudinary";
import { log } from "console";
import dotenv from "dotenv";
dotenv.config();
import fs from "fs";

cloudinary.config({
	cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
	api_key: process.env.CLOUDINARY_CLOUD_API_KEY,
	api_secret: process.env.CLOUDINARY_CLOUD_API_SECRET,
});

const uploadOnCloudinary = async (file) => {
	if (!file) return null;
	try {
		const response = await cloudinary.uploader.upload(file, {
			resource_type: "auto",
		});

		fs.unlinkSync(file);
		return response;
	} catch (error) {
		fs.unlinkSync(file);
		console.log("ERROR: Cloudinary failed !");
		return null;
	}
};

export default uploadOnCloudinary;
