import { z } from "zod";
import mongoose from "mongoose";

export const toggleSubscriptionSchema = z.object({
    channelId: z.string().refine((id) => mongoose.Types.ObjectId.isValid(id), "Invalid channel ID")
});
