import {Router} from "express"
import authMiddleware from "../middlewares/auth.middleware.js"
import {createTweet,updateTweet,deleteTweet,getUserTweet} from "../controllers/tweet.controller.js"
const tweetRouter = Router()

tweetRouter.post("/",authMiddleware,createTweet)
tweetRouter.patch("/:tweetId",authMiddleware,updateTweet)
tweetRouter.delete("/:tweetId",authMiddleware,deleteTweet)
tweetRouter.get("/",authMiddleware,getUserTweet)

export default tweetRouter