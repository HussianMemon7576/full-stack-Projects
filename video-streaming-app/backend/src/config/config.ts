import dotenv from "dotenv"
import type { StringValue } from "ms";
dotenv.config()


if(!process.env.MONGO_URI){
    throw new Error("MONGO_URI is missing")
}

if(!process.env.ACCESS_Token_Secret){
    throw new Error("ACCESS_Token_Secret is missing")
}
if(!process.env.ACCESS_TOKEN_expiry){
    throw new Error("ACCESS_TOKEN_expiry is missing")
}

if(!process.env.REFRESH_Token_Secret){
    throw new Error("REFRESH_Token_Secret is missing")
}

if(!process.env.REFRESH_TOKEN_expiry){
    throw new Error("REFRESH_TOKEN_expiry is missing")
}

if(!process.env.CLOUDINARY_NAME){
    throw new Error("CLOUDINARY_NAME is missing")
}
if(!process.env.CLOUDINARY_API_KEY){
    throw new Error("CLOUDINARY_API_KEY is missing")
}

if(!process.env.CLOUDINARY_API_SECRET){
    throw new Error("CLOUDINARY_API_SECRET is missing")
}
if(!process.env.GOOGLE_CLIENT_ID){
    throw new Error("GOOGLE_CLIENT_ID is missing")
}
if(!process.env.GOOGLE_CLIENT_SECRET){
    throw new Error("GOOGLE_CLIENT_SECRET is missing")
}
if(!process.env.GOOGLE_REFRESH_TOKEN){
    throw new Error("GOOGLE_REFRESH_TOKEN is missing")
}
if(!process.env.GOOGLE_ACCESS_TOKEN){
    throw new Error("GOOGLE_ACESS_TOKEN is missing")
}
if(!process.env.GOOGLE_USER){
    throw new Error("GOOGLE_USER is missing")
}

export const Config = {
    MONGO_URI : process.env.MONGO_URI,
    ACCESS_Token_Secret : process.env.ACCESS_Token_Secret,
    ACCESS_TOKEN_expiry : process.env.ACCESS_Token_expiry as StringValue ,
    REFRESH_Token_Secret : process.env.REFRESH_Token_Secret ,
    REFRESH_TOKEN_expiry : process.env.REFRESH_Token_expiry as StringValue,
    CLOUDINARY_NAME: process.env.CLOUDINARY_NAME,
    CLOUDINARY_API_KEY : process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
    GOOGLE_CLIENT_ID : process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET : process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_REFRESH_TOKEN : process.env.GOOGLE_REFRESH_TOKEN,
    GOOGLE_ACCESS_TOKEN : process.env.GOOGLE_ACCESS_TOKEN,
    GOOGLE_USER : process.env.GOOGLE_USER


}