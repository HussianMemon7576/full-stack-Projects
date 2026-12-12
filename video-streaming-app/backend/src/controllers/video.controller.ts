import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import type { MulterFiles } from "../types/types.js"
import { ApiError } from "../utils/ApiError.js";
import { deleteVideoService, getVideoService, uploadVideoService } from "../services/video.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const uploadVideo = asyncHandler(async function uploadVideo(req:Request,res:Response) {
    const {id} = req.user
    const {title,description} = req.body
    const files  = req.files as MulterFiles
    if(!files || !Array.isArray(files.thumbnail) ||!files.thumbnail?.[0] || !Array.isArray(files.video) || !files.video?.[0]) {
        throw new ApiError(400,"Thumbnail and video file are required")
    }
    const thumbnail = files.thumbnail[0]
    const video = files.video[0]
    const result = await uploadVideoService(id,title,description,thumbnail,video)
    return res.status(201).json(new ApiResponse  (201,"Video uploaded successfully",{data : result}))

})
export const deleteVideo = asyncHandler(async function deletevideo(req:Request,res:Response) {
    const {id} = req.user
    const {videoId} = req.params
    if(!videoId || typeof videoId !== "string"){
        throw new ApiError(400 , "Video id is missing")
    }
    const result = await deleteVideoService(id,videoId)
    return res.status(200).json(new ApiResponse  (200,"Video deleted successfully",{data : result.deletedVideo}))
})

export const getVideo = asyncHandler(async function getVideo(req:Request,res:Response) {
    const {id} = req.user
    const {videoId} = req.params
    if(typeof videoId !== "string"){
        throw new ApiError(400 , "Video Id is missing")
    }
    const result = await getVideoService(id,videoId)
    return res.status(200).json(new ApiResponse(200 , "video get successfullty" , {video : result.updateVideo , watchHistory : result.userWatchHistory}))
})