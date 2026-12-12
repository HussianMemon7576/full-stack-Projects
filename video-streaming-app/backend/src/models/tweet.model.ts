import mongoose, { mongo } from "mongoose"

export const tweetSchema = new mongoose.Schema({
    content : {
        type : String,
        required : true,
        min : [1 , "content must be 1 chracters"],
        max : [300 , "content must be 300 chracter"]
    },
    channelId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    }

} , {timestamps:true})

tweetSchema.index({channelId : 1 })
export const Tweet = mongoose.model("Tweet" , tweetSchema)
