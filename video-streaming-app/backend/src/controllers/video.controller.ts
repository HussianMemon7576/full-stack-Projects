import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import type { MulterFiles } from "../validation/files.validation.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadVideoService } from "../services/video.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const uploadVideo = asyncHandler(async function uploadVideo(req:Request,res:Response) {
    // {videoFile , description,title,thumbnail,userid}
    const {id} = req.user
    const {title,descripition} = req.body
    const files  = req.files as MulterFiles
    if(!files || !Array.isArray(files.thumbnail) ||  !files.thumbnail?.[0] || !Array.isArray(files.video) || !files.video?.[0]) {
        throw new ApiError(400,"Thumbnail and video file are required")
    }
    const thumbnail = files.thumbnail[0]
    const video = files.video[0]
    const result = await uploadVideoService(id,title,descripition,thumbnail,video)
    return res.status(201).json(new ApiResponse  (201,"Video uploaded successfully",{data : result}))
})