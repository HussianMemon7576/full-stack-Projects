import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createTweetService, deleteTweetService, getAllTweetsService } from "../services/tweet.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import mongoose from "mongoose";

export const createTweet  = asyncHandler(async function createTweet(req:Request,res:Response) {
const {id} = req.user
const {content} = req.body
const result  = await createTweetService(id , content)
return res.status(201).json( new ApiResponse(201 , "Tweet created successfully" , {data : result.createTweet}))
 })


export const getAllTweets = asyncHandler(
    async (req: Request, res: Response) => {

        const userId = req.user.id;
        const cursor = req.query.cursor as string | undefined;

        const result = await getAllTweetsService(userId, cursor);
        console.log("Response tweets:", result.tweets.length);

        res.status(200).json(
            new ApiResponse(
                200,
                "Tweets fetched successfully",
                result
                
            )
        );
    }
);


 export const deleteTweet = asyncHandler(async function deleteTweet(req:Request,res:Response) {

    const {id} = req.user
    const {tweetId} = req.body
   
    
    if(typeof tweetId!== "string"){
        throw new ApiError(401, "tweetId must be string")
    }
    const result = await deleteTweetService(id , tweetId)
    return res.status(200).json(new ApiResponse(200 , "Tweet deleted Successfully"))
 })