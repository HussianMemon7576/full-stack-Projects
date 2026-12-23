import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createCommentService, deleteCommentService, getCommentsService } from "../services/comment.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const createComment = asyncHandler(async function createComment(req:Request, res : Response) {
    const {id} = req.user
    const {content , targetId , targetType } = req.body
    const result = await createCommentService( id , content, targetId , targetType)
    return res.status(201).json(new ApiResponse(201 , "Comment created successfully" , {comment : result.create}))
})
export const  deleteComment = asyncHandler(async function deleteComment(req:Request, res : Response) {
    const {id} = req.user
    const {CommentId , type} = req.params
    console.log(type)
    if(typeof CommentId !== "string" || typeof type !== "string"){
        throw new ApiError(400 , "CommentId or type must be string")
    }
    const result = await deleteCommentService(id, CommentId , type)
    return res.status(200).json(new ApiResponse(200 , "Comment deleted Successfully"))
})

export const getComments = asyncHandler(async function getComments(req:Request , res:Response) {
    const {targetId , targetType} = req.params
    const cursor = req.query.cursor as string | undefined

    if(typeof targetId !== "string" || typeof targetType !== "string"){
        throw new ApiError(400 , "targetId and targetType must be string")
    }

    const result = await getCommentsService(targetId , targetType , cursor)
    return res.status(200).json(new ApiResponse(200 , "Comments fetched successfully" , result))
})
