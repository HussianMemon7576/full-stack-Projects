import mongoose  from "mongoose";
import type { PipelineStage } from "mongoose";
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
    return await Video.findByIdAndUpdate({_id : videoId} , {$inc : {views : 1}} , {returnDocument : "after"})
        .populate({ path: "owner", select: "fullName username avatar" })
}


export async function getAllHomeVideosDAO(cursor?: string) {

    const pipeline : PipelineStage[] = [
        // 1. Published videos filter
        {
            $match: {
                isPublished: true,
                ...(cursor && {
                    _id: {
                        $lt: new mongoose.Types.ObjectId(cursor)
                    }
                })
            }
        },

  
        {
            $sort: {
                _id: -1
            }
        },

        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner"
            }
        },

        // 4. Owner array ko object banana
        {
            $unwind: "$owner"
        },

        // 5. Sirf required fields
        {
            $project: {
                title: 1,
                description: 1,
                thumbnail: 1,
                 videoFile: 1, 
                duration: 1,
                views: 1,
                createdAt: 1,

                owner: {
                    _id: "$owner._id",
                    fullName: "$owner.fullName",
                    username: "$owner.username",
                    avatar: "$owner.avatar"
                }
            }
        },

  
        {
            $limit: 11
        }
    ];

    return await Video.aggregate(pipeline);
}

export async function getRelatedVideosDAO(videoId: string, ownerId: string, title: string, cursor?: string) {
    const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const words = Array.from(new Set(
        title
            .toLowerCase()
            .split(/[^a-z0-9]+/i)
            .map((w) => w.trim())
            .filter((w) => w.length > 2)
    )).slice(0, 6)

    const regexSource = words.map(escapeRegex).join("|")
    const titleRegex = regexSource ? new RegExp(regexSource, "i") : null

    const baseMatch: any = {
        isPublished: true,
        _id: { $ne: new mongoose.Types.ObjectId(videoId) }
    }
    if (cursor) {
        baseMatch._id = { $ne: new mongoose.Types.ObjectId(videoId), $lt: new mongoose.Types.ObjectId(cursor) }
    }

    const pipeline: PipelineStage[] = [
        { $match: baseMatch },
        {
            $addFields: {
                sameChannel: {
                    $cond: [{ $eq: ["$owner", new mongoose.Types.ObjectId(ownerId)] }, 1, 0]
                },
                titleMatch: titleRegex ? {
                    $cond: [{ $regexMatch: { input: "$title", regex: titleRegex } }, 1, 0]
                } : 0,
                descriptionMatch: titleRegex ? {
                    $cond: [{ $regexMatch: { input: "$description", regex: titleRegex } }, 1, 0]
                } : 0,
            }
        },
        {
            $addFields: {
                relevanceScore: {
                    $add: [
                        { $multiply: ["$sameChannel", 5] },
                        { $multiply: ["$titleMatch", 3] },
                        { $multiply: ["$descriptionMatch", 1] },
                    ]
                }
            }
        },
        { $sort: { relevanceScore: -1, _id: -1 } },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner"
            }
        },
        { $unwind: "$owner" },
        {
            $project: {
                title: 1,
                description: 1,
                thumbnail: 1,
                videoFile: 1,
                duration: 1,
                views: 1,
                createdAt: 1,
                owner: {
                    _id: "$owner._id",
                    fullName: "$owner.fullName",
                    username: "$owner.username",
                    avatar: "$owner.avatar"
                }
            }
        },
        { $limit: 11 }
    ]

    return await Video.aggregate(pipeline)
}

export async function searchVideosDAO(query: string, limit = 20) {
    const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    return await Video.aggregate([
        {
            $match: {
                isPublished: true,
                $or: [{ title: regex }, { description: regex }]
            }
        },
        { $sort: { _id: -1 } },
        { $limit: limit },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner"
            }
        },
        { $unwind: "$owner" },
        {
            $project: {
                title: 1,
                description: 1,
                thumbnail: 1,
                duration: 1,
                views: 1,
                createdAt: 1,
                owner: {
                    _id: "$owner._id",
                    fullName: "$owner.fullName",
                    username: "$owner.username",
                    avatar: "$owner.avatar"
                }
            }
        }
    ])
}
