import { WatchHistory } from "../models/watchHistory.model.js";

export async function createWatchHistory(userId:string,videoId:string){
    return await WatchHistory.create({user : userId , video : videoId})
}
export async function deleteAllhistoryByVideoId(videoId:string){
    return await WatchHistory.deleteMany({video : videoId})
}