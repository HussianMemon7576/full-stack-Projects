import { createUser, fetchedUserChannelProfile, findUserByEmail, findUserbyId, findUserByIdwithoutPassword,  updateUserPassword } from "../dao/auth.opretions.js";
import { ApiError } from "../utils/ApiError.js";
import { generateAvatar } from "../utils/generateAvatar.js";
import CloudinaryService from "../services/cloudinary.service.js"
import {generateUsername} from "../utils/generateUsername.js"
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";
import crypto from "node:crypto"
import { createSession, findSession, findUserbyRefreshToken, updateSession } from "../dao/session.opretion.js";
import jwt, { type JwtPayload } from "jsonwebtoken"
import { RefreshandAccessToken } from "../utils/JwtandSession.js";
import { Config } from "../config/config.js";
import bcrypt from "bcrypt"
import { WatchHistory } from "../models/watchHistory.model.js";
import mongoose from "mongoose";
import { clearWatchHistoryByUserId, deleteWatchHistoryByVideoId } from "../dao/watchHistory.opretions.js";
import { findVideobyId } from "../dao/video.opretion.js";

// => register Service

export async function registerService(
    fullName: string,
    email: string,
    password: string,
    ip : string | undefined,
    user_Agent : string | undefined
) {
    const isUserAlreadyExists = await findUserByEmail(email);

    if (isUserAlreadyExists) {
        throw new ApiError(409, "User already exists with this email");
    }

    const userAvatar = generateAvatar(fullName);

    if (!userAvatar) {
        throw new ApiError(500, "Avatar generation failed");
    }

    const file = `data:image/svg+xml;base64,${Buffer.from(userAvatar).toString("base64")}`;

    const uploadedAvatar = await CloudinaryService.uploadFilesToCloudinary(file, {
        resourceType: "image",
        folder: "youtube/avatars"
    });

    if (!uploadedAvatar) {
        throw new ApiError(500, "Avatar upload failed");
    }

    const username = await generateUsername(fullName);

  const registeredUser = await createUser(
    fullName,
    email,
    password,
    username,
    {
        url: uploadedAvatar.secure_url,
        public_id: uploadedAvatar.public_id
    }
);
    const refreshToken = generateRefreshToken(registeredUser._id)
 
    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")
    
    const sessionModel = await createSession(refreshTokenHash,ip,user_Agent,registeredUser._id)
    const accessToken =  generateAccessToken(registeredUser._id,sessionModel._id)


    return {
        registeredUser,
        sessionModel,
        refreshToken,
        accessToken
    };
}

export async function loginService(email:string,password:string, ip : string | undefined, user_Agent : string | undefined) {
    

      const user = await findUserByEmail(email)
      if(!user){
         throw new ApiError(401, "Invalid email/username or password");
      }
      console.log(user)
      const isPasswordValid = await user.isPasswordCorrect(password)
      if(!isPasswordValid){
        throw new ApiError(401, "Invalid email/username or password");
      }
      console.log("123")
      console.log(isPasswordValid)
     
      const {accessToken,refreshToken} =  await RefreshandAccessToken(user._id,ip,user_Agent)
      return {
        accessToken,refreshToken,user
      }
      
   
}

export async function logoutService(id:string,sessionid:string,refreshToken:string) {
    if (!refreshToken) {
        throw new ApiError(401, "Refresh Token is not available");
    }

    let decoded: JwtPayload;
    try {
        decoded = jwt.verify(refreshToken , Config.REFRESH_Token_Secret) as JwtPayload
    } catch {
        throw new ApiError(401, "Refresh Token is invalid or expired");
    }
    if(!decoded || !decoded.id || typeof decoded.id !== "string"){
        throw new ApiError(401, "Refresh Token is invalid")
    }
    const refreshTokenHash  = crypto.createHash('sha256').update(refreshToken).digest("hex")

    
    const update = await updateSession(id ,refreshTokenHash)
    return {
        session : update,
        message : "User logout successfully"
    }
}


export async function RefreshAcessTokenAndRefreshTokenService(oldRefreshToken:string) {
    if(!oldRefreshToken){
        throw new ApiError(401, "Unauthorized")
    }

    let decoded: JwtPayload;
    try {
        decoded = jwt.verify(oldRefreshToken,Config.REFRESH_Token_Secret) as JwtPayload
    } catch {
        throw new ApiError(401, "Refresh Token is invalid or expired");
    }
    if(!decoded){
        throw new ApiError(401, "Refresh Token is invalid")
    }
    const User = await findUserbyId(decoded.id)
    if(!User){
        throw new ApiError(401,"User not found ")
    }
    const oldRefreshTokenhash = crypto.createHash("sha256").update(oldRefreshToken).digest("hex")
    const session = await findUserbyRefreshToken(oldRefreshTokenhash)
    if(!session){
        throw new ApiError(401, "Session not found")
    }

    const {accessToken,refreshToken,refreshTokenHash} = await RefreshandAccessToken(User._id,undefined,undefined,oldRefreshTokenhash)

    return{
        accessToken,refreshToken,refreshTokenHash
    }
}


export async function changePasswordService(oldPassword:string , newPassword : string , confirmPassword:string , userId : string){
    const user = await findUserByIdwithoutPassword(userId)
    if(!user) {
        throw new ApiError(401, "User not found")
    }
    const isOldPasswordCorrect = await user.isPasswordCorrect(oldPassword)
    if(!isOldPasswordCorrect){
        throw new ApiError(401, "Old password is incorrect")
    }
    if(oldPassword === newPassword){
        throw new ApiError(400, "New password cannot be the same as the old password")
    }
    if(newPassword !== confirmPassword){
        throw new ApiError(400, "New password and confirm password do not match")
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const updatedUser = await updateUserPassword(userId,hashedPassword)
    if(!updatedUser){
        throw new ApiError(500, "Failed to update password")
    }
    return {
        user : updatedUser,
    }
}

export async function changeAvatarService(userId:string , filePath:string){
   const user  = await findUserByIdwithoutPassword(userId)
   if(!user){
    throw new ApiError(401 , "Unauthorized")
   }
   console.log(filePath)
   const oldFilePath  = user.avatar.public_id
   const uploadNewAvatar = await CloudinaryService.uploadFilesToCloudinary(filePath , {
    folder : "youtube/avatars",
    resourceType : "image",
    isDeleting : true
   })
if(!uploadNewAvatar){
    throw new ApiError(500 , "Failed to upload new avatar")
}



   try {
    user.avatar.url = uploadNewAvatar.secure_url
    user.avatar.public_id = uploadNewAvatar.public_id
    await user.save()
   
   } catch (error) {
    console.log( "Error" ,error)
    await CloudinaryService.deleteFileFromCloudinary(uploadNewAvatar.public_id)
    throw new ApiError(500 , "Failed to upload new avatar")
   }

   const deleteOldAvatarfromClodudinary = await CloudinaryService.deleteFileFromCloudinary(oldFilePath)
    
   return {
    user : user
   }

}
export async function uploadCoverImageService(userId:string , filePath:string){

    const user = await findUserByIdwithoutPassword(userId)
    if(!user){
        throw new ApiError(401 , "UnAuthorized")
    }
    const upload =  await CloudinaryService.uploadFilesToCloudinary(filePath , {
        folder : "youtube/CoverImages",
        resourceType : "image",
        isDeleting : true
    })
    if(!upload || !upload.public_id || !upload.secure_url){
        throw new ApiError(500 , "Internal Server Error")
    }
    try {
        user.coverImage.url = upload.secure_url
        user.coverImage.public_id = upload.public_id
        await user.save()

    } catch (error) {
        console.log("Error" , error)
        await CloudinaryService.deleteFileFromCloudinary(upload.public_id)
        throw new ApiError(500 , "Failed to upload cover image")
        
    }
    return {
        user: user
    }
}

export async function UpdateCoverImageService(userId:string , filePath:string){
    const user = await findUserByIdwithoutPassword(userId)
    if(!user){
        throw new ApiError(401 , "UnAuthorized")
    }
    const oldCoverImagePath = user.coverImage.public_id
    const upload = await CloudinaryService.uploadFilesToCloudinary(filePath , {
        folder : "youtube/CoverImages",
        resourceType : "image",
        isDeleting : true
    })

    if(!upload || !upload.public_id || !upload.secure_url){
        throw new ApiError(500 , "Internal Server Error")
    }
    try {
        user.coverImage.url = upload.secure_url
        user.coverImage.public_id = upload.public_id
        await user.save()

    } catch (error) {
        console.log("Error" , error)
        await CloudinaryService.deleteFileFromCloudinary(upload.public_id)
        throw new ApiError(500 , "Failed to upload cover image")
    }

    if (oldCoverImagePath) {
        await CloudinaryService.deleteFileFromCloudinary(oldCoverImagePath);
    }

    return {
        user : user
    }
}

export async function channelProfileService(username:string,userId:string){
  const userChannelProfile = await fetchedUserChannelProfile(username,userId)
  if(!userChannelProfile || userChannelProfile.length === 0){
    throw new ApiError(404 , "User not found")
  }
  return {
    userChannelProfile : userChannelProfile[0]
  }
}

export async function userWatchHistoryService(id:string) {
    const user = await findUserbyId(id)
    if(!user){
        throw new ApiError(404 , "User not found")
    }
    const result =await  WatchHistory.aggregate([
        {
          $match : {
            user : new mongoose.Types.ObjectId(id)
          }  
        },
        {
            $sort : {
                watchedAt : -1
            }
        },
        {
            $lookup : {
                from : "videos",
                localField : "video",
                foreignField : "_id",
                as : "video",
                pipeline : [
                    {
                        $lookup : {
                            from : "users",
                            localField : "owner",
                            foreignField : "_id",
                            as :  "owner",
                            pipeline : [
                                {
                                    $project : {
                                        fullName : 1,
                                        avatar : 1,
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $addFields : {
                            owner : {
                                $first : "$owner"
                            }
                        }
                    }
                ]
            }
        },
        {
            $unwind : "$video"
        },
        {
            $addFields : {
                "video.watchedAt" : "$watchedAt"
            }
        },
        {
            $replaceRoot : {
                newRoot : "$video"
            }
        }
    ])
    return {
        watchHistory : result
    }
}

export async function changeFullNameService(id: string, fullName: string) {

    const user = await findUserbyId(id);

    const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;

    if (!user) {
        throw new ApiError(404, "User not found");
    }
  if (user.fullNameChangedAt) {

        const passedTime = Date.now() - user.fullNameChangedAt.getTime();

        const remainingTime = THREE_DAYS - passedTime;

        if (remainingTime > 0) {

            const remainingHours = Math.ceil(remainingTime / (60 * 60 * 1000));

             const remainingMinutes = Math.floor((remainingTime % (60 * 60 * 1000)) / (60 * 1000));

    const remainingSeconds = Math.floor((remainingTime % (60 * 1000)) / 1000);
            throw new ApiError(400,  `You can change your full name again after ${remainingHours} hours, ${remainingMinutes} minutes and ${remainingSeconds} seconds`);

        }
    }

    if (user.fullName === fullName) {
        throw new ApiError(400, "New full name must be different");
    }
console.log(user.fullNameChangedAt)
  

    try {
        user.fullName = fullName;
        user.fullNameChangedAt = new Date();

        await user.save();

        return user;

    } catch (error) {
        throw new ApiError(500, "Failed to update full name");
    }
}

export async function getCurrentUserService(id : string) {
    const user = await findUserbyId(id)
    if(!user){
        throw new ApiError(404 , "User not found")
    }
    return { user }
}

export async function clearWatchHistoryService(id:string) {
    const user = await findUserbyId(id)
    if(!user){
        throw new ApiError(404 , "User not found")
    }
    await clearWatchHistoryByUserId(id)
    return
}

export async function deleteWatchHistoryItemService(userId:string , videoId:string) {
    if(!mongoose.Types.ObjectId.isValid(videoId)){
        throw new ApiError(400 , "Invalid videoId")
    }
    const user = await findUserbyId(userId)
    if(!user){
        throw new ApiError(404 , "User not found")
    }
    const video = await findVideobyId(videoId)
    if(!video){
        throw new ApiError(404 , "Video not found")
    }
    await deleteWatchHistoryByVideoId(userId , videoId)
    return
}
