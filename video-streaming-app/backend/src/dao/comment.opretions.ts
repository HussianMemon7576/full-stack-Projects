import type mongoose from "mongoose";
import { Comment } from "../models/comment.model.js";

export async function createComment(userId:string , content : string , targetId : string , targetType : string){
    return  await Comment.create({
    user: userId,
    content,
    targetId,
    targetType
});
}

export async function findComment(userId : string , CommentId : string) {
    return Comment.findOne({_id : CommentId , user : userId})
}

export async function findCommentById(CommentId : string) {
    return Comment.findById({_id : CommentId})
}
export async function deleteComment(userId : string , CommentId : string, session : mongoose.ClientSession) {
      return Comment.findOneAndDelete({_id : CommentId , user : userId} , {session})
}
export async function deleteManyComment(tweetId:string , session:mongoose.ClientSession){
    return await Comment.deleteMany({targetId : tweetId} , {session})
}

export async function getCommentsDAO(targetId:string , targetType:string , limit:number , cursor?:string){
    const filter : any = {
        targetId : targetId,
        targetType : targetType,
    }

    if(cursor){
        filter._id = { $lt : cursor }
    }

    return await Comment.find(filter)
        .sort({ _id: -1 })
        .limit(limit + 1)
        .populate({
            path: "user",
            select: "fullName username avatar"
        })
        .lean();
}
