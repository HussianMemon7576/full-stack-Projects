import crypto from "node:crypto";
import {User} from "../models/user.model.js"
import { ApiError } from "./ApiError.js";
export async function generateUsername(fullName: string) {

    const cleanName = fullName
        .trim()
        .replace(/\s+/g, "")
        .replace(/[^a-zA-Z0-9]/g, "");

    for (let i = 0; i < 6; i++) {

        const random = crypto.randomBytes(2).toString("hex");

        const username = `@${cleanName}-${random}`;

       const existingUser = await User.exists({ username });

if (existingUser) continue;

return username;
    }

    throw new ApiError(401,"Unique username not found");
}