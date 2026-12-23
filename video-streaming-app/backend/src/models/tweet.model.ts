import mongoose, { mongo } from "mongoose"
import { maxLength, minLength } from "zod";

export const tweetSchema = new mongoose.Schema({
    content : {
        type : String,
        required : true,
        minLength : [1 , "content must be 1 chracters"],
        maxLength : [300 , "content must be 300 chracter"]
    },
    channelId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    }

} , {timestamps:true})

tweetSchema.index({ channelId: 1, _id: -1 });
export const Tweet = mongoose.model("Tweet" , tweetSchema)
