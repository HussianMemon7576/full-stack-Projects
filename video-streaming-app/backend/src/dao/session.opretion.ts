import type mongoose from "mongoose";
import { Session } from "../models/session.model.js";

export async function createSession
(refreshTokenHash:string, ip:string | undefined,user_Agent : string | undefined,userId:mongoose.Schema.Types.ObjectId)
{
    return await Session.create({refreshTokenHash:refreshTokenHash,ip:ip,userAgent:user_Agent,userId:userId})
}

export async function findSession(id:string,sessionid:string){
    return await Session.findOne({_id : sessionid , userId : id , revoked : false})
}
export async function findUserbyRefreshToken(refreshTokenHash:string){
    return await Session.findOne({ refreshTokenHash : refreshTokenHash, revoked : false})

}
export async function updateSession( id: string,refreshTokenHash: string) {
    return await Session.findOneAndUpdate(
        {
            
            userId : id,
            revoked: false,
            refreshTokenHash: refreshTokenHash
        },
        {
            $set: {
                revoked: true,
                
            },
            $unset : {
                refreshTokenHash : 1
            }
        },
        {
             returnDocument: "after"
        }
    );
}


export async function updateRefreshTokenSession(userid:mongoose.Schema.Types.ObjectId,oldRefreshTokenhash:string,newRefreshTokenHash:string) {
 return await Session.findOneAndUpdate({userId : userid,refreshTokenHash : oldRefreshTokenhash},{$set : {refreshTokenHash : newRefreshTokenHash },} ,  {returnDocument : "after"})
  
}
