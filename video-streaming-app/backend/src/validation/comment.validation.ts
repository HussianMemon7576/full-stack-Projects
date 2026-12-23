import mongoose from "mongoose";
import { z } from "zod";

export const createCommentSchema = z.object({


    content: z.string()
        .trim()
        .min(1, "Comment cannot be empty")
        .max(1000, "Comment cannot exceed 1000 characters"),

    targetId: z.string().refine(
        (id) => mongoose.Types.ObjectId.isValid(id),
        "Invalid target ID"
    ),

    targetType: z.enum(["Video", "Tweet"])
});

export const commentParamsSchema = z.object({
    CommentId: z.string().refine(
        (id) => mongoose.Types.ObjectId.isValid(id),
        "Invalid comment ID"
    ),
    type: z.enum(["Video", "Tweet"])
});

export const getCommentsParamsSchema = z.object({
    targetId: z.string().refine(
        (id) => mongoose.Types.ObjectId.isValid(id),
        "Invalid target ID"
    ),
    targetType: z.enum(["Video", "Tweet"])
});

export const getCommentsQuerySchema = z.object({
    cursor: z.string().refine(
        (id) => mongoose.Types.ObjectId.isValid(id),
        "Invalid cursor"
    ).optional()
});
