import mongoose from "mongoose";
import { z } from "zod";

export const createPlaylistSchema = z.object({
    title : z.string()
    .min(1, "title must be at least 7 characters")
    .max(50, "title cannot exceed 20 characters"),
    descripition: z.string()
     .min(1, "descripition must be at least 7 characters")
    .max(350, " descripition cannot exceed 20 characters"),
})

export const uploadVideoinPlayListSchema = z.object({
    playListId : z.string()
    .refine(
        (id) => mongoose.Types.ObjectId.isValid(id),
        "Invalid playListId"
    ),
    videoId : z.string()
    .refine((id) => mongoose.Types.ObjectId.isValid(id) , 
        "Invalid VideoId"
        )
})


export const playlistParamsSchema = z.object({
    playlistId: z.string().refine(
        (id) => mongoose.Types.ObjectId.isValid(id),
        "Invalid playlist ID"
    )
});

export const deleteVideoParamsSchema = z.object({
    playlistId: z.string().refine(
        (id) => mongoose.Types.ObjectId.isValid(id),
        "Invalid playlist ID"
    ),
    videoId : z.string().refine((id) => mongoose.Types.ObjectId.isValid(id) , "Invalid VideoId")
});


export const updatePlaylistSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Title cannot be empty")
        .max(100, "Title cannot exceed 100 characters")
        .optional(),

    descripition: z
        .string()
        .trim()
        .min(1, "Description cannot be empty")
        .max(350, "Description cannot exceed 350 characters")
        .optional()

}
).refine(
    (data) => data.title !== undefined || data.descripition !== undefined,
    {
        message: "At least one field (title or description) is required"
    }
    
);

export const getAllPlaylistSchema = z.object({
    userPlaylistId : z.string().refine((value) => mongoose.Types.ObjectId.isValid(value) , "Invalid userPlaylistId")
})