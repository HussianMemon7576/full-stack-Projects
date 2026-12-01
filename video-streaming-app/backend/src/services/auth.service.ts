// => register Service

import { createUser, findUserByEmail, findUserbyId } from "../dao/auth.opretions.js";
import { ApiError } from "../utils/ApiError.js";
import { generateAvatar } from "../utils/generateAvatar.js";
import uploadFilestoCloudinary from "./cloudinary.service.js";
import {generateUsername} from "../utils/generateUsername.js"
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";
import crypto from "node:crypto"
import { createSession, findSession, findUserbyRefreshToken, updateSession } from "../dao/session.opretion.js";
import jwt, { type JwtPayload } from "jsonwebtoken"
import { RefreshandAccessToken } from "../utils/JwtandSession.js";
import { Config } from "../config/config.js";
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

    const uploadedAvatar = await uploadFilestoCloudinary(file, {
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
    

    const decoded  = jwt.verify(refreshToken , Config.REFRESH_Token_Secret) as JwtPayload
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

    const decoded  = jwt.verify(oldRefreshToken,Config.REFRESH_Token_Secret) as JwtPayload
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

export async function profileService(userid:string) {
    const user = await findUserbyId(userid)
    if(!user){
        throw new ApiError(401 , "Not found")
    }

    return {user}
}

