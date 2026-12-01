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
    return await User.findOne({_id:id}).select("-password")
}
