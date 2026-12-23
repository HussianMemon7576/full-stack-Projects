import { verify } from "crypto";
import { asyncHandler } from "../utils/asyncHandler.js";
import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/ApiError.js";
import jwt, { type Jwt } from "jsonwebtoken"
import { Config } from "../config/config.js";
import type {JwtPayload} from "jsonwebtoken"
import { findSession } from "../dao/session.opretion.js";
import { findUserByIdwithoutPassword } from "../dao/auth.opretions.js";
export const  verifyJwt = asyncHandler(async function (req:Request,res:Response,next:NextFunction) {
    const authHeader = req.headers?.authorization
    if(!authHeader){
        throw new ApiError(401,"Access Token is not availibe")
    }
    const accessToken = authHeader.split(" ")[1]
    if(!accessToken){
    throw new ApiError(401,"Access Token is not availibe")
    }


    let decoded: JwtPayload;
    try {
        decoded = jwt.verify(accessToken,Config.ACCESS_Token_Secret) as JwtPayload
    } catch {
        throw new ApiError(401, "Access Token is invalid or expired");
    }
        if (  !decoded ||typeof decoded.id !== "string" || typeof decoded.sessionid !== "string") {
        throw new ApiError(401, "Access Token is Invalid");
    }
    const user = await findUserByIdwithoutPassword(decoded.id)
        if(!user) {
        throw new ApiError(404 , "User not found")
      }
     
      const session = await findSession(decoded.id,decoded.sessionid)
    
      
    if(!session) {
        throw new ApiError(401 , "Session not found ")
    }

    
    req.user =  {
       id :  decoded.id,
       sessionid : decoded.sessionid
    }
    next()

})