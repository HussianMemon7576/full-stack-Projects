import mongoose from "mongoose";
import { z } from "zod";

export const uploadTweetSchema = z.object({
    content: z
    .string()
    .trim()
    .min(1, "Tweet cannot be empty")
    .max(300, "Tweet cannot exceed 280 characters"),
})
export const deleteTweetSchema = z.object({
    tweetId : z.string().refine((val) => mongoose.isObjectIdOrHexString(val) , "Inavlid tweetId")
})