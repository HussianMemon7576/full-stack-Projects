import mongoose from "mongoose"


const playlistSchema = new mongoose.Schema({
    title : {
        type : String,
        required : true,
        minlength: [1, "playlist cannot be empty"],
        maxlength: [50, "playlist cannot exceed 350 characters"],
        unique : true
    },
      descripition : {
        type : String,
        required : true,
        minlength: [1, "descripition cannot be empty"],
        maxlength: [350, "descripition cannot exceed 350 characters"]
    },
    owner : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    },
    videos : [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video"

        }
    ]
} , {timestamps:true})

export const playlist = mongoose.model( "playlist" , playlistSchema  )