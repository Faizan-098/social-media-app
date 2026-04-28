import app from "./src/app.js";
import connectDB from "./src/db/db.js";
import dotenv from "dotenv";
import asyncHandler from "./src/utils/asyncHandler.js";
import ApiError from "./src/utils/ApiError.js";
import ApiResponse from "./src/utils/ApiResponse.js";
dotenv.config();



connectDB()
	.then(() => {
		app.listen(process.env.PORT, () => {
			console.log(`Server is running at ${process.env.PORT} !`);
		});
	})
	.catch((error) => {
		console.log(`Db Failed to connect : ${error.message}`);
	});
