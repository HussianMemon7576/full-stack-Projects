import express from "express"
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { parseSchema } from "../middlewares/parseSchema.js";
import { deleteTweetSchema, uploadTweetSchema } from "../validation/tweet.validation.js";
import { createTweet, deleteTweet, getAllTweets } from "../controllers/tweet.controller.js";

const router = express.Router()

router.route("/create-tweet").post(verifyJwt, parseSchema(uploadTweetSchema) , createTweet)
router.route("/get-all-tweets").get( verifyJwt, getAllTweets);
router.route("/delete-tweet").delete(verifyJwt, parseSchema(deleteTweetSchema),deleteTweet)


export default router