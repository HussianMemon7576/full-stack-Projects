import { Video } from "../models/video.model.js";

export async function createVideoinDb(id: string, title: string, description: string, thumbnailUrl: string, thumbnailPublicId : string, videoUrl: string, videoPublicId: string, duration: number) {
    return await Video.create({
         thumbnail: {
            url: thumbnailUrl,
            publicId: thumbnailPublicId
        },
        videoFile: {
            url: videoUrl,
            publicId: videoPublicId
        },
        title,
        description,
        duration : duration,
        owner:id
    })
}

export async function findVideobyId(videoId : string){
    return await Video.findById({_id : videoId})
}

export async function deleteVideobyId(videoId : string){
    return await Video.findByIdAndDelete({_id : videoId})
}

export async function findVideoAndUpdate(videoId:string){
    return await Video.findByIdAndUpdate({_id : videoId} , {$inc : {views : 1}} , {returnDocument : "after"}).select("-owner -isPublished")
}