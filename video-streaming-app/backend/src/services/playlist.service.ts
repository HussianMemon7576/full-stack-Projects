import { addVideoInPlaylist, createPlaylist, deletePlaylistDAO, findPlaylist, findPlaylistbyId, findPlaylistDAO, getAllUserPlaylistDAO, getPlaylistDetailsDAO, removeVideoFromPlaylist, updatePlaylist } from "../dao/playlist.opretion.js";
import { findVideobyId } from "../dao/video.opretion.js";
import { ApiError } from "../utils/ApiError.js";


export async function createPlaylistService(title : string , description:string , userId : string) {
    const findUserPlaylist = await findPlaylist(title)
    if(findUserPlaylist){
        throw new ApiError(409 , "playlist Already exists")
    }

    const createUserPlaylist  = await createPlaylist(title,description,userId)
    if(!createUserPlaylist){
        throw new ApiError(500 , "Playlist does not create")
    }
    return {createUserPlaylist}
}

export async function uploadVideoInPlaylist(playlistId:string , videoId : string , userId : string) {
    const findVideo  = await findVideobyId(videoId)
    if(!findVideo){
        throw new ApiError(404 , "Video not found")
    }
    const findPlaylist  = await findPlaylistbyId(playlistId , userId)
    if(!findPlaylist){
        throw new ApiError(404 , "Playlist not found")
    }
    const addVideo = await addVideoInPlaylist(playlistId,userId,videoId)
    if(!addVideo){
        throw new ApiError(500 , "Internal error While adding the video in Playlist" )
    }
    return {addVideo}
}

export async function updatePlaylistService(userId:string , playlistId : string , title? : string , descripition? : string) {
    const findPlaylist = await findPlaylistbyId(playlistId , userId)
    if(!findPlaylist){
        throw new ApiError(404 , "playList not found")
    }
    console.log(title , descripition)
    const updateUserPlaylist = await updatePlaylist(playlistId,userId,title,descripition)
if(!updateUserPlaylist){
    throw new ApiError(500 , "Internal Error while updating Playlist")
}
console.log(updateUserPlaylist)
return {updatePlaylist : updateUserPlaylist}
}

export async function deleteVideoFromPlaylistService(userId:string , playlistId : string , videoId : string) {
    const findVideo  = await findVideobyId(videoId)
    if(!findVideo){
        throw new ApiError(404 , "Video not found")
    }
       const findPlaylist  = await findPlaylistbyId(playlistId , userId)
    if(!findPlaylist){
        throw new ApiError(404 , "Playlist not found")
    }
    const remove = await removeVideoFromPlaylist(userId , playlistId , videoId)
    return 
}


export async function deletePlaylistService(userId: string,  playlistId: string) {

    const playlist = await findPlaylistDAO(userId, playlistId);

    if (!playlist) {
        throw new ApiError(404, "Playlist not found");
    }

    await deletePlaylistDAO(playlistId);
}

export async function getAllUserPlaylistService(userId : string , userplaylistId : string,  limit : number , cursor? : string ) {
 const result = await getAllUserPlaylistDAO(  userplaylistId, limit,  cursor);

    const hasMore = result.length > limit;

    const playlists = result.slice(0, limit);

    const nextCursor = hasMore
        ? playlists[playlists.length - 1]._id.toString()
        : null;

    return {
        playlists,
        nextCursor,
        hasMore
    };
}

export async function getPlaylistDetailsService(playlistId: string) {

    const result = await getPlaylistDetailsDAO(playlistId);

    if (!result.length) {
        throw new ApiError(404, "Playlist not found");
    }

    return result[0];
}