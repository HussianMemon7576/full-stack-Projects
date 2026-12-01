import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { loginService, logoutService, profileService, RefreshAcessTokenAndRefreshTokenService, registerService } from "../services/auth.service.js";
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
    if (!req.user) {
    throw new ApiError(401, "Unauthorized");
}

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
   

    return res.status(201).json(new ApiResponse(201,"New Token generated Successfully",{data:accessToken ,}))
    // mere pass aygea refresh Token
    // check karun aaya hai ya nhi 
    // agar aaya hai to usse karunga decode 
    // decode me ogi id us id se  
})

// Profile => Post

const userProfile = asyncHandler(async function profile(req:Request,res:Response) {
      if (!req.user) {
    throw new ApiError(401, "Unauthorized");
}
    const {id} =  req.user
    const result = await profileService(id)

    return res.status(200).json(new ApiResponse(200, "Profile Fetched Successfully", {user : result.user}))
})

const updateAvatar = asyncHandler(async function updateAvatar(req:Request,res:Response) {
    
})

export {register,loginUser,logoutUser,refreshAccessToken,userProfile}