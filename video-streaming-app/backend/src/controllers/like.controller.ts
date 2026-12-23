import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getLikeStatusService, toggleLikeService } from "../services/like.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const toggleLike = asyncHandler(async function toggleLike(req:Request,res:Response) {
    const {targetId , targetType , type} = req.body
    console.log(targetId , targetType ,type)
    const {id} = req.user
    const result = await toggleLikeService(targetId, targetType , type , id)
    return res.status(200).json(new ApiResponse(200,result.message, { userLike: result.userLike }));

})

export const getLikeStatus = asyncHandler(async function getLikeStatus(req:Request , res:Response) {
    const {targetType , targetId} = req.params
    const {id} = req.user
    if(typeof targetId !== "string" || typeof targetType !== "string"){
        throw new ApiError(400 , "targetId and targetType must be string")
    }
    const result = await getLikeStatusService(targetId , targetType , id)
    return res.status(200).json(new ApiResponse(200 , "Like status fetched successfully" , result))
})
