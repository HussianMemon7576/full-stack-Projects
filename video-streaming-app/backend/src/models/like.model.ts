
import mongoose from "mongoose";

const likeSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: "targetType"

    },

    targetType: {
        type: String,
        enum: ["Video", "Comment", "Tweet"],
        required: true,
    },

    type: {
        type: String,
        enum: ["like", "dislike"],
        required: true
    }

}, { timestamps: true });

// Prevent duplicate reactions
likeSchema.index(
    {
        user: 1,
        targetId: 1,
        targetType: 1
    },
    { unique: true }
);

export const Like = mongoose.model("Like", likeSchema);
