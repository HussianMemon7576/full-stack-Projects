import type mongoose from "mongoose";
import { Like } from "../models/like.model.js";

export async function delteteManyLike(tweetId:string, session:mongoose.ClientSession) {
    return await Like.deleteMany({targetId:tweetId} , {session} )
}
export const findUserlike = async (  id: string,  targetId: string, targetType: string) => {
    return await Like.findOne({
        user: id,
        targetId,
        targetType
    });
};
export async function createLike(userId : string,targetId:string, targetType :string , type : string) {
    
    return await Like.create({user : userId , targetId : targetId , targetType : targetType , type : type})
}

export async function deleteManyLike(CommentId : string , targetType : string , session : mongoose.ClientSession) {
    return await Like.deleteMany({targetId : CommentId , targetType : targetType} , {session})
}

export async function getLikeCountsDAO(targetId : string , targetType : string) {
    const likes = await Like.countDocuments({ targetId , targetType , type : "like" })
    const dislikes = await Like.countDocuments({ targetId , targetType , type : "dislike" })
    return { likes , dislikes }
}
