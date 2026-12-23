import mongoose from "mongoose";
import { string } from "zod";
import { User } from "../models/user.model.js";

export async function findUserByEmail(email:string) {
    return await User.findOne({email:email})
}

export async function createUser(fullName: string, email: string, password: string,username: string, avatar: {  url: string,  public_id: string;}
) {
    return await User.create({
        fullName,
        email,
        password,
        username,
        avatar
    });
}


export async function findUserbyId(id:string) {
    return await User.findById({_id:id}).select("-password")
}
export async function findUserByIdwithoutPassword(id:string) {
    return await User.findById({_id:id})
}
export async function updateUserPassword(id:string,confirmPassword:string) {
    return await User.findByIdAndUpdate( { _id : id},{password:confirmPassword},{returnDocument : "after"})
}

export async function fetchedUserChannelProfile(username:string,id:string) {
    return  await User.aggregate([
        {
            $match : {
                username : username
            }
        },

        {
            $lookup : {
                from : "subsciptions",
                localField : "_id",
                foreignField : "channel",
                as : "subscribers"
            },
        } , 

        {
            $lookup : {
                from : "subsciptions",
                localField : "_id",
                foreignField : "subscriber",
                as : "Subscribed"
            }
        },

        {
            $addFields : {
                subscibersCount : {
                    $size : "$subscribers"
                },

                 subscibedCount : {
                    $size : "$Subscribed"
                },
                isSubscribed : {
                    $cond : {
                        if : {$in : [new mongoose.Types.ObjectId(id) , "$subscribers.subscriber"]},
                        then : true,
                        else : false
                    }
                }
            }
        }, 
         {
            $project : {
                _id : 1,
                fullName : 1,
                username : 1,
                email : 1,
                avatar : 1,
                coverImage : 1,
                subscibersCount : 1,
                subscibedCount : 1,
                isSubscribed : 1,
                
         } 
        },



    ])
}

export async function searchUsersDAO(query: string, limit = 10) {
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const regex = new RegExp(escaped, "i")
    return await User.find({
        $or: [{ fullName: regex }, { username: regex }]
    }).select("fullName username avatar").limit(limit).lean()
}
