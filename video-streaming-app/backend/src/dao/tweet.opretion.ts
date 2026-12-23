import type mongoose from "mongoose";
import { Tweet } from "../models/tweet.model.js";

export async function createTweetD(id:string, content:string){
    return await  Tweet.create({content : content , channelId : id})
}

export async function findTweet(id:string , tweetId:string){
    return await Tweet.findOne({channelId:id , _id : tweetId})
}
export async function deleteTweetbyId(tweetId : string , session : mongoose.ClientSession){
    return await Tweet.findByIdAndDelete({_id : tweetId} , {session} )
}
export async function findTweetbyId(targetId : string) {
    return await Tweet.findById({_id : targetId})
}




export const getAllTweetsDAO = async (
    userId: string,
    cursor: string | undefined,
    limit: number
) => {

    const filter: any = {
        channelId: userId
    };

    // If cursor exists, fetch older tweets
    if (cursor) {
        filter._id = {
            $lt: cursor
        };
    }

    return await Tweet.find(filter)
        .sort({ _id: -1 })
        .limit(limit + 1)
        .populate({
            path: "channelId",
            select: "fullName username avatar"
        })
        .lean();
};