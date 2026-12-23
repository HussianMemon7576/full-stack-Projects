import mongoose from "mongoose";
import { findUserByIdwithoutPassword } from "../dao/auth.opretions.js";
import { createTweetD, deleteTweetbyId, findTweet, getAllTweetsDAO } from "../dao/tweet.opretion.js";
import { Tweet } from "../models/tweet.model.js";
import { ApiError } from "../utils/ApiError.js";
import { delteteManyLike } from "../dao/like.opretion.js";
import {deleteManyComment} from "../dao/comment.opretions.js"

export async function createTweetService(id:string, content:string){
    const user = await findUserByIdwithoutPassword(id)
    if(!user){
        throw new ApiError(404 , 'User not found')
    }
    const createTweet = await createTweetD(id , content)
    if(!createTweet) {
        throw new ApiError(500 , "Tweet not created")
    }
    return {createTweet}
}


const LIMIT = 10;

export const getAllTweetsService = async (
    userId: string,
    cursor?: string
) => {

    // Validate cursor
    if (cursor && !mongoose.Types.ObjectId.isValid(cursor)) {
        throw new ApiError(400, "Invalid cursor");
    }

    // Fetch tweets
    const tweets = await getAllTweetsDAO(
        userId,
        cursor,
        LIMIT
    );
    console.log("DAO tweets:", tweets.length);

    // Check whether more tweets exist
    const hasMore = tweets.length > LIMIT;

    // Send only 10 tweets
    const data = tweets.slice(0, LIMIT);
console.log("Service data:", data.length);

    // Last tweet ID becomes next cursor
    const nextCursor = hasMore
        ? data[data.length - 1]._id.toString()
        : null;

    return {
        tweets: data,
        nextCursor,
        hasMore
    };
};
export async function deleteTweetService(id:string , tweetId : string) {
    const originalTweet = await findTweet(id, tweetId)
    if(!originalTweet){
        throw new ApiError(404 , "Tweet not foud")
    }
const session = await mongoose.startSession();
    try {
       session.startTransaction()
       const tweetLikes = await delteteManyLike(tweetId , session)
const tweetComment = await deleteManyComment(tweetId , session)
const deleteOriginalTweet = await deleteTweetbyId(tweetId , session)
await session.commitTransaction();
}

catch(err){
     await session.abortTransaction();
     throw err
} finally{

  await session.endSession();

}
}

