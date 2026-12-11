import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { changeAvatarService, changeFullNameService, changePasswordService, channelProfileService, loginService, logoutService,  RefreshAcessTokenAndRefreshTokenService, registerService, uploadCoverImageService, userWatchHistoryService } from "../services/auth.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { setRefreshTokenCookie } from "../utils/generateToken.js";
import { ApiError } from "../utils/ApiError.js";

// Register Api => post

const register = asyncHandler(async function registerUser(req:Request,res:Response) {
    const {fullName,email,password} = req.body
    const result = await registerService(fullName,email,password,req.ip,req.headers["user-agent"])
     const {registeredUser,sessionModel,accessToken,refreshToken} = result
       const refresh_cookie = setRefreshTokenCookie(res,refreshToken)
   
    return res.status(201).json(new ApiResponse(201,"user Registered sucessfully",{user:{fullName:registeredUser.fullName,username:registeredUser.username,email:registeredUser.email,avatar:registeredUser.avatar},accessToken}))

})

const loginUser  = asyncHandler(async function login(req:Request,res:Response) {
     const { email, password } = req.body;

     const result = await loginService(email,password,req.ip,req.headers["user-agent"])
    const {user,accessToken,refreshToken} = result
       const refresh_cookie = setRefreshTokenCookie(res,refreshToken)

    return res.status(201).json(new ApiResponse(201,"user Login sucessfully",{user:{fullName:user.fullName,username:user.username,email:user.email,avatar:user.avatar},accessToken}))

    // Check whether input is an email or username
    // get data from User
    // check if empty 
    // check User in db with email 
    // verify password
    // create session 
    // create tokens 
    // return 
})


//  => logout User =>  post
const logoutUser = asyncHandler(async function logout(req:Request,res:Response) {

    const { id, sessionid } = req.user;
const refreshToken = req.cookies.refreshToken
    const result = await logoutService(id,sessionid,refreshToken)
    return res.status(200).clearCookie("refreshToken").json(new ApiResponse(200, result.message , {session : result.session}))
})

//  refreshAcessToken => post
const refreshAccessToken = asyncHandler(async function acessTokenRotation(req:Request,res:Response) {
    const oldRefreshToken = req.cookies.refreshToken
   const result = await  RefreshAcessTokenAndRefreshTokenService(oldRefreshToken)

     const {accessToken,refreshToken,refreshTokenHash} = result
       const refresh_cookie = setRefreshTokenCookie(res,refreshToken)
   

    return res.status(201).json(new ApiResponse(201,"New Token generated Successfully",{accessToken:accessToken ,}))
    // mere pass aygea refresh Token
    // check karun aaya hai ya nhi 
    // agar aaya hai to usse karunga decode 
    // decode me ogi id us id se  
})




// changePassword => post
const changePassword = asyncHandler(async function changeUserPassword(req:Request,res:Response) {
  
    const {id} = req.user

    const {oldPassword , newPassword , confirmPassword} = req.body
    const result = await changePasswordService(oldPassword,newPassword,confirmPassword,id)
    const {user} = result
    return res.status(200).json(new ApiResponse(200, "Password updated successfully", {user:{fullName:user.fullName,username:user.username,email:user.email,avatar:user.avatar}}))

})

 const changeAvatar = asyncHandler(async function changeUserAvatar(req:Request,res:Response){
   const {id} = req.user
    const file = req.file
    if(!file || !file.path){
        throw new ApiError(400,"File not found")
    }
    const result = await changeAvatarService(id,file.path)
const {user} = result
    return res.status(200).json(new ApiResponse(200, "Avatar updated successfully", {user:{fullName:user.fullName,username:user.username,email:user.email,avatar:user.avatar}}))


    
})

const uploadCoverImage = asyncHandler(async function uploadCoverImage(req:Request,res:Response) {
    const CoverImage = req.file
    const {id} = req.user
    if(!CoverImage || !CoverImage.path){
        throw new ApiError(400 , "Please Upload Cover Image")
    }
    const result = await uploadCoverImageService(id, CoverImage.path)
    const {user} = result
    return res.status(200).json(new ApiResponse(200, "Cover Image uploaded successfully",{user:{fullName:user.fullName,username:user.username,email:user.email,avatar:user.avatar , coverImage:user.coverImage}}))
})      

const UpdateCoverImage = asyncHandler(async function changeUserCoverImage(req:Request,res:Response){
    const updateCoverImageFile = req.file
    const {id} = req.user
    if(!updateCoverImageFile || !updateCoverImageFile.path){
        throw new ApiError(400,"File not found")
    }
    const result = await uploadCoverImageService(id,updateCoverImageFile.path)
    const {user} = result
    return res.status(200).json(new ApiResponse(200, "Cover Image updated successfully", {user:{fullName:user.fullName,username:user.username,email:user.email,avatar:user.avatar , coverImage:user.coverImage}}))
    
})

// Profile => get

const channelProfile = asyncHandler(async function channelProfile(req:Request,res:Response){
    const {username} = req.params
    const {id} = req.user
    if(!username || typeof username !== "string"){ 
        throw new ApiError(400 , "username is missing")
    }   

    const result = await channelProfileService(username,id)

    return res.status(200).json(new ApiResponse(200, "User Channel Profile fetched successfully", {userChannelProfile:result.userChannelProfile}))
})

// watchHistory => get

const userWatchHistory = asyncHandler(async function getUserWatchHistoryHistory(req:Request,res:Response) {
    const {id} = req.user

    const result = await userWatchHistoryService(id)
    return res.status(200).json(new ApiResponse(200, "User Watch History fetched successfully", {watchHistory:result}))
})

// fullName => patch

const changeFullName = asyncHandler(async function changeUserFullName(req:Request,res:Response) {
    const {id} = req.user
    const {fullName} = req.body
    const result = await changeFullNameService(id,fullName)
    return res.status(200).json(new ApiResponse(200, "FullName updated successfully", {user:result}))
})
export {register,loginUser,logoutUser,refreshAccessToken,changePassword,changeAvatar,uploadCoverImage,UpdateCoverImage,channelProfile, userWatchHistory,changeFullName} 
