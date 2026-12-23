import mongoose from "mongoose";
import { z } from "zod";

export const toggleLikeSchema = z.object({
  targetId: z.string().refine(
    (id:string) => mongoose.Types.ObjectId.isValid(id),
    "Invalid target ID"
  ),

  targetType: z.enum(["Video", "Tweet", "Comment"]),

  type: z.enum(["like", "dislike"]),
});

export const likeStatusParamsSchema = z.object({
  targetId: z.string().refine(
    (id:string) => mongoose.Types.ObjectId.isValid(id),
    "Invalid target ID"
  ),
  targetType: z.enum(["Video", "Tweet", "Comment"]),
});
