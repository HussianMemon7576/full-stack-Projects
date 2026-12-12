import { findUserByIdwithoutPassword } from "../dao/auth.opretions.js";
import { createVideoinDb, findVideoAndUpdate, findVideobyId } from "../dao/video.opretion.js";
import { createWatchHistory, deleteAllhistoryByVideoId } from "../dao/watchHistory.opretions.js";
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
        Promise.all([
        cloudinaryService.deleteFileFromCloudinary(videoThumbnail),
        cloudinaryService.deleteFileFromCloudinary(videoFile)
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