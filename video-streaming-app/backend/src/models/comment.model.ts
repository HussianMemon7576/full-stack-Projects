
import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    content: {
        type: String,
        required: true,
        trim: true
    },

    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: "targetType"
    },

    targetType: {
        type: String,
        enum: ["Video", "Post"],
        required: true
    }

}, { timestamps: true });

export const Comment = mongoose.model("Comment", commentSchema);
