import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import type { MulterFiles } from "../types/types.js"
import { ApiError } from "../utils/ApiError.js";
import { deleteVideoService, getAllHomeVideoService, getAllVideosService, getRelatedVideosService, getVideoService, searchVideosService, uploadVideoService } from "../services/video.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";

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

export const getAllVideos = asyncHandler(async function getAllvideos(req:Request,res:Response) {
    const {channelId} = req.params
    console.log(channelId)
    if(!channelId || typeof channelId !== "string"){
        throw new ApiError(400 , "Channel Id is missing")
    }
    const {id} = req.user
    const cursor  = req.query.cursor


if (cursor !== undefined) {
  if (
    typeof cursor !== "string" ||
    !mongoose.isObjectIdOrHexString(cursor)
  ) {
    throw new ApiError(400, "Cursor is invalid");
  }
}
    const result  = await getAllVideosService(id , channelId,cursor)
    
    return res.status(200).json(new ApiResponse(200 , "All videos fetched successfully" , {videos : result.videos , nextCursor : result.nextCursor , hasMoreVideos : result.hasMoreVideos}))
})

export const getAllHomeVideos = asyncHandler(async function getAllHomeVideos(req:Request , res:Response) {
  
    const cursor = req.query.cursor ?? undefined
    if (cursor !== undefined) {
  if (
    typeof cursor !== "string" ||
    !mongoose.isObjectIdOrHexString(cursor)
  ) {
    throw new ApiError(400, "Cursor is invalid");
  }
}  
const result = await  getAllHomeVideoService(cursor);
 return res.status(200).json( new ApiResponse(   200,  "Home videos fetched successfully",  result, ) );
})

export const getRelatedVideos = asyncHandler(async function getRelatedVideos(req:Request , res:Response) {
    const {videoId} = req.params
    if(typeof videoId !== "string" || !mongoose.isObjectIdOrHexString(videoId)){
        throw new ApiError(400 , "Invalid videoId")
    }
    const cursor = req.query.cursor
    if(cursor !== undefined && (typeof cursor !== "string" || !mongoose.isObjectIdOrHexString(cursor))){
        throw new ApiError(400 , "Cursor is invalid")
    }
    const result = await getRelatedVideosService(videoId , cursor as string | undefined)
    return res.status(200).json(new ApiResponse(200 , "Related videos fetched successfully" , result))
})

export const searchVideos = asyncHandler(async function searchVideos(req:Request , res:Response) {
    const q = req.query.q
    if(typeof q !== "string" || q.trim().length === 0){
        throw new ApiError(400 , "Search query is required")
    }
    const result = await searchVideosService(q)
    return res.status(200).json(new ApiResponse(200 , "Search results fetched successfully" , result))
})
