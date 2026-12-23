import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createPlaylistService, deletePlaylistService, deleteVideoFromPlaylistService, getAllUserPlaylistService, getPlaylistDetailsService, updatePlaylistService, uploadVideoInPlaylist } from "../services/playlist.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import mongoose from "mongoose";

export const createPlaylist = asyncHandler(async function (req:Request,res:Response){
    const {id} = req.user
    const {title , descripition} = req.body
    const result = await createPlaylistService(title , descripition , id)
    return res.status(201).json(new ApiResponse(201 , "Playlist created sucessfully" , {playlist : result.createUserPlaylist}))
})

export const uploadVideo  = asyncHandler(async function uploadVideo(req:Request,res:Response) {
    const {playListId,videoId} = req.params
    const {id} = req.user
    if(typeof playListId !== "string" || typeof videoId !== "string"){
        throw new ApiError(400 , "playListId or VideoId must be stirng")
    }
    const result = await uploadVideoInPlaylist(playListId , videoId , id)
    return res .status(200).json(new ApiResponse(200 , "Video added in Playlist sucessfully", {playlist : result.addVideo}))
})

export const updatePlaylist = asyncHandler(async function updatePlaylist(req:Request,res:Response) {
    const {id} = req.user
    const {playlistId} = req.params
    if(typeof playlistId !== "string"){
        throw new ApiError(400 , "playlistId must be string")
    }
    const {title,descripition} = req.body
    console.log(title , descripition)
    const result = await updatePlaylistService(id , playlistId , title ,descripition)
    return res.status(200).json(new ApiResponse(200 , "playlist updated sucessfully" , {playlist : result.updatePlaylist}))

})


export const deleteVideoPlaylist = asyncHandler(async function deleteVideoPlaylist(req:Request,res:Response) {



    const {id} = req.user
    const {playlistId , videoId }  = req.params
    console.log(playlistId , videoId)
    if(typeof playlistId !== "string" || typeof videoId !== "string"){
        throw new ApiError(400 , "playlistId aur videoId must be string")
    }
    const result = await deleteVideoFromPlaylistService(id , playlistId , videoId)
    return res.status(200).json(new ApiResponse(200 , "Video deleted from playlist sucessfully"))
})


export const deletePlaylist = asyncHandler(async (req, res) => {
    const {id} = req.user
    const { playlistId } = req.params;

    if(typeof playlistId !== "string"){
        throw new ApiError(400 , "playlistId must be string")
    }
    await deletePlaylistService(id, playlistId);

    return res.status(200).json(new ApiResponse(200, "Playlist deleted successfully"));
});

export const getAllUserPlaylist = asyncHandler(async function getAllPlaylist(req:Request,res:Response) {


    const {id} = req.user
    const {userPlaylistId} = req.params
    const requestedLimit = Number(req.query.limit) || 10;

    const limit = Math.min(requestedLimit, 20);
    const cursor = req.query.cursor ?? undefined
    if(typeof userPlaylistId !== "string"){
        throw new ApiError(400 , "userplaylistId must be string")
    }
    if (cursor !== undefined && ( typeof cursor !== "string" || !mongoose.isValidObjectId(cursor))) {
        throw new ApiError(400, "Cursor is invalid");
    }
    const result = await getAllUserPlaylistService(id , userPlaylistId ,  limit , cursor)
    return res.status(200).json(new ApiResponse(200 , "Playlist fetched sucessfully" , {playlists : result.playlists , nextCursor : result.nextCursor , hasMore : result.hasMore} ))
})


export const getPlaylistDetails = asyncHandler(
    async (req: Request, res: Response) => {

        const { playlistId } = req.params;

        if (typeof playlistId !== "string") {
            throw new ApiError(400, "Invalid playlistId");
        }

        const result = await getPlaylistDetailsService(playlistId);

        return res.status(200).json(
            new ApiResponse(
                200,
                "Playlist fetched successfully",
                result
            )
        );
    }
);