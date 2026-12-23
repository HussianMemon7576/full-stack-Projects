import mongoose from "mongoose";
import { createComment, deleteComment, findComment, getCommentsDAO } from "../dao/comment.opretions.js";
import { findTweetbyId } from "../dao/tweet.opretion.js";
import { findVideobyId } from "../dao/video.opretion.js";
import { ApiError } from "../utils/ApiError.js";
import { Like } from "../models/like.model.js";
import { deleteManyLike } from "../dao/like.opretion.js";

export async function createCommentService(id : string , content : string,targetId : string , targetType : string) {
    let target;

if (targetType === "Video") {
    target = await findVideobyId(targetId)
} else {
    target = await findTweetbyId(targetId)
}

if (!target) {
    throw new ApiError(404, `${targetType} not found`);
}
const create = await createComment(id , content , targetId , targetType)
if(!create){
    throw new ApiError(500 , "comment didi not create error")
}
return {create}
}

export async function deleteCommentService(userId : string ,CommentId : string , type : string) {
    const isCommentAlreadyExsists = await findComment(userId , CommentId)
    if(!isCommentAlreadyExsists){
        throw new ApiError(404 , "Comment not found")
    }
    const session = await mongoose.startSession();
    try {
         session.startTransaction()
        const deleteLikes = await deleteManyLike(CommentId ,"Comment" , session )
     const deleteMyComment = await deleteComment(userId, CommentId , session)
       await session.commitTransaction();

    } catch (error) {
          await session.abortTransaction();
           throw error;
} finally {
    await session.endSession();
}
    return

    }

    


export async function getCommentsService(targetId : string , targetType : string , cursor?:string) {
    const limit = 10

    let target;
    if (targetType === "Video") {
        target = await findVideobyId(targetId)
    } else {
        target = await findTweetbyId(targetId)
    }

    if (!target) {
        throw new ApiError(404, `${targetType} not found`);
    }

    const comments = await getCommentsDAO(targetId , targetType , limit , cursor)
    const hasMore = comments.length > limit
    const data = comments.slice(0, limit)
    const nextCursor = hasMore ? data[data.length - 1]._id.toString() : null

    return {
        comments : data,
        nextCursor,
        hasMore
    }
}
