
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
        trim: true,
        minlength: [1, "Comment cannot be empty"],
        maxlength: [1000, "Comment cannot exceed 1000 characters"]
    },

    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: "targetType"
    },

    targetType: {
        type: String,
        enum: ["Video", "Tweet"],
        required: true
    }

}, { timestamps: true });

export const Comment = mongoose.model("Comment", commentSchema);
