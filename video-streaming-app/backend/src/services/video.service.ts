import { findUserByIdwithoutPassword } from "../dao/auth.opretions.js";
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
 
    const createVideo = await Video.create({
          thumbnail: {
            url: uploadedThumbnail.url,
            publicId: uploadedThumbnail.publicId
        },
        videoFile: {
            url: uploadedVideo.url,
            publicId: uploadedVideo.publicId
        },
        title,
        description,
        duration : uploadedVideo.duration,
        owner: user._id
      
       
    })

    return createVideo
}