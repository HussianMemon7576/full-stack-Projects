import type mongoose from "mongoose";
import { Config } from "../config/config.js";
import jwt from "jsonwebtoken"

function generateAccessToken(id:mongoose.Schema.Types.ObjectId,sessionid :mongoose.Schema.Types.ObjectId){
    return jwt.sign({id : id, sessionid },Config.ACCESS_Token_Secret,{expiresIn: Config.ACCESS_TOKEN_expiry})
}

function generateRefreshToken(id:mongoose.Schema.Types.ObjectId){
    return jwt.sign({id : id},Config.REFRESH_Token_Secret,{expiresIn : Config.REFRESH_TOKEN_expiry})
}


import type { Response } from "express";

export function setRefreshTokenCookie(res:Response,refreshToken: string) {
    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/"
    });
}


export {generateAccessToken,generateRefreshToken}