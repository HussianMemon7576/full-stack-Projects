import mongoose from "mongoose";
import { playlist } from "../models/playlist.model.js";

export async function findPlaylist(title:string) {
    return await  playlist.findOne({title : title})
}

export async function createPlaylist(title:string , descripition : string , userId : string) {
    return await playlist.create({title:title , descripition: descripition , owner : userId})
}

export async function findPlaylistbyId(playlistId : string  , userId : string){
    return await playlist.findOne({_id : playlistId , owner : userId})
}
export async function addVideoInPlaylist(playlistId : string , userId : string , videoId : string) {
    return await playlist.findOneAndUpdate({
        _id : playlistId,
        owner : userId
    } , {
        $addToSet:{
            videos : videoId
        }
    }, {returnDocument : "after"})
}
export async function updatePlaylist(playlistId : string  , userId : string, title?:string , descripition? : string){
    const updateFields: { title?: string; descripition?: string } = {};
    if (title !== undefined) updateFields.title = title;
    if (descripition !== undefined) updateFields.descripition = descripition;

    return await playlist.findOneAndUpdate(
        {
            _id: playlistId,
            owner: userId
        },
        {
            $set: updateFields
        },
        {
            returnDocument : "after"
       
        }
    )
}


export async function removeVideoFromPlaylist(  userId: string, playlistId: string,   videoId: string) {
    return await playlist.findOneAndUpdate(
        {
            _id: playlistId,
            owner: userId,
            videos: videoId
        },
        {
            $pull: {
                videos: videoId
            }
        },
        {
            returnDocument : "after"
        }
    );
}

export async function findPlaylistDAO( userId: string,playlistId: string) {
    return await playlist.findOne({
        _id: playlistId,
        owner: userId
    });
}

export async function deletePlaylistDAO(playlistId: string) {
    return await playlist.findByIdAndDelete(playlistId);
}


export const getUserPlaylistsDAO = async (userId:string, limit:number, cursor?:string, ) => {

    return await playlist.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(userId),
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
            $limit: limit + 1
        },
        {
            $project: {
                title: 1,
                descripition: 1,
                description: "$descripition",
                owner: 1,
                createdAt: 1,
                updatedAt: 1
            }
        }
    ]);
};

export async function getAllUserPlaylistDAO(  channelOwnerId : string, limit:number, cursor?:string) {

    return await playlist.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(channelOwnerId),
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
            $limit: limit + 1
        }
    ]);
}



export async function getPlaylistDetailsDAO(playlistId: string) {

    return await playlist.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(playlistId)
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "videos",
                foreignField: "_id",
                as: "videos"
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
        {
            $unwind: "$owner"
        },
        {
            $project: {
                title: 1,
                descripition: 1,
                description: "$descripition",
                videos: 1,
                owner: {
                    fullName: "$owner.fullName",
                    avatar: "$owner.avatar"
                }
            }
        }
    ]);
}