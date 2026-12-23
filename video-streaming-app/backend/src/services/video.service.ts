import mongoose from "mongoose";
import { findUserByIdwithoutPassword } from "../dao/auth.opretions.js";
import { createVideoinDb, findVideoAndUpdate, findVideobyId, getAllHomeVideosDAO, getRelatedVideosDAO, searchVideosDAO } from "../dao/video.opretion.js";
import { createWatchHistory, deleteAllhistoryByVideoId } from "../dao/watchHistory.opretions.js";
import { searchUsersDAO } from "../dao/auth.opretions.js";
import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import cloudinaryService from "./cloudinary.service.js";

export async function uploadVideoService(userId: string, title: string, description: string, thumbnailFile: Express.Multer.File, videoFile: Express.Multer.File) {
        let uploadedThumbnail;
    let uploadedVideo;

    const user = await findUserByIdwithoutPassword(userId)
    if(!user){
        throw new ApiError(400 , "User not found")

    }
    try {
        uploadedThumbnail  = await cloudinaryService.uploadFilesToCloudinary(thumbnailFile.path, {
            folder : "youtube/thumbanil",
            resourceType : "image",
            isDeleting : true
        })

    } catch (error) {
        throw new ApiError(500 , "Failed to upload thumbnail to Cloudinary")
    }

    try {
        uploadedVideo  = await cloudinaryService.uploadFilesToCloudinary(videoFile.path, {
            folder : "youtube/video",
            resourceType : "video",
            isDeleting : true
        })
    } catch (error) {
        throw new ApiError(500 , "Failed to upload video to Cloudinary")
    }
 
    const createVideo = await createVideoinDb(user._id,title,description,uploadedThumbnail.url,uploadedThumbnail.public_id,uploadedVideo.url,uploadedVideo.public_id,uploadedVideo.duration)

    return createVideo
}

export async function deleteVideoService(id:string,videoId:string) {
    const user = await findUserByIdwithoutPassword(id)
    if(!user){
        throw new ApiError(404 , "User not found")
    }
    const video = await findVideobyId(videoId)
    if(!video){
        throw new ApiError(404 , "Video not found")
    }
    if (video.owner.toString() !== id) {
    throw new ApiError(403, "You are not authorized to delete this video")
}

    const videoThumbnail = video.thumbnail.publicId
    const videoFile = video.videoFile.publicId
    if(!videoThumbnail || !videoFile){
        throw new ApiError(500 , "VideoThumbnail or videoFile is missing")
    }
    const delete_watchHistory  = await deleteAllhistoryByVideoId(videoId)
    if(!delete_watchHistory){
        throw new ApiError(500 , "Failed to delete watch history")
    }
const deletedVideo = await Video.findByIdAndDelete(videoId)
    if(!deletedVideo){
        throw new ApiError(404 , "Video not found")
    }
    
    try {
        await Promise.all([
        cloudinaryService.deleteFileFromCloudinary(videoThumbnail, "image"),
        cloudinaryService.deleteFileFromCloudinary(videoFile, "video")
        ])
        
    } catch (error) {
        throw new ApiError(500 , "Failed to delete video from Cloudinary")
    }
    
    return {deletedVideo}
}

export async function getVideoService(userId:string, videoId:string) {
    const user  = await findUserByIdwithoutPassword(userId)
    if(!user){
        throw new ApiError(404 , "User not found")
    }

    const video = await findVideobyId(videoId)
    if(!video){
        throw new ApiError(404 , "Video not found")
    }
    const updateVideo  = await findVideoAndUpdate(videoId)
if (!updateVideo) {
    throw new ApiError(500, "Failed to update video");
}
    const userWatchHistory  = await createWatchHistory(userId,videoId)

if (!userWatchHistory) {
    throw new ApiError(500, "Failed to create watch history");
}
    return {updateVideo,userWatchHistory}    
}

export async function getAllVideosService(id:string,  channelId : string , cursor?:string ) {
    const limit = 10
    const user  = await findUserByIdwithoutPassword(id)

    if(!user){
        throw new ApiError(404 , "User not found")
    }
    const channelUser  = await findUserByIdwithoutPassword(channelId)

    if(!channelUser){
        throw new ApiError(404 , "Channel user not found")
    }
  
    const filter: any = {
    owner: channelUser._id,
    isPublished: true
};
if (cursor) {
    filter._id = {
        $lt: new mongoose.Types.ObjectId(cursor as string)
    };
}

    const Videos = await Video.find(filter).sort({_id : -1}).limit(limit + 1)
    const hasMoreVideos = Videos.length > limit
    const tenVideos  =  Videos.slice(0, limit)
    const nextCursor = hasMoreVideos ? tenVideos[tenVideos.length - 1]._id: null
    console.log(nextCursor)
    return {videos : tenVideos , nextCursor , hasMoreVideos}

}


export async function getAllHomeVideoService(cursor? : string) {
    
    const videos = await getAllHomeVideosDAO(cursor);


    const hasMore = videos.length > 10;

    
    const result = videos.slice(0, 10);

   
    const nextCursor = hasMore
        ? result[result.length - 1]._id.toString()
        : null;

    return {
        videos: result,
        hasMore,
        nextCursor
    };
}

export async function getRelatedVideosService(videoId: string, cursor?: string) {
    const video = await findVideobyId(videoId)
    if (!video) {
        throw new ApiError(404, "Video not found")
    }
    const videos = await getRelatedVideosDAO(videoId, String(video.owner), video.title, cursor)
    const hasMore = videos.length > 10
    const result = videos.slice(0, 10)
    const nextCursor = hasMore ? result[result.length - 1]._id.toString() : null
    return { videos: result, hasMore, nextCursor }
}

export async function searchVideosService(query: string) {
    const q = query.trim()
    if (!q) return { videos: [], channels: [] }
    const [videos, channels] = await Promise.all([
        searchVideosDAO(q, 20),
        searchUsersDAO(q, 10)
    ])
    return { videos, channels }
}
