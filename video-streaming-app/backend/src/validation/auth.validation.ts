import mongoose from "mongoose";
import z, { email } from "zod"






export const registerSchema  = z.object({
  
    email : 
    z.email() ,
    
    password : 
    z.string()
    .min(7, "Password must be at least 7 characters")
    .max(20, "Password cannot exceed 20 characters"),

    fullName : 
    z.string()
    .min(3, "fullName must be at least 10 characters")
    .max(30, "fullName cannot exceed 30 characters"),


  })





export const loginSchema = z.object({
    email: z
        .email()
        .trim()
        .min(1, "Email or username is required"),
       

    password: z
        .string()
        .min(1, "Password is required"),
});


export const  chnagePasswordSchema = z.object({
 oldPassword : 
    z.string()
    .min(7, "Password must be at least 7 characters")
    .max(20, "Password cannot exceed 20 characters"),
     newPassword : 
    z.string()
    .min(7, "Password must be at least 7 characters")
    .max(20, "Password cannot exceed 20 characters"),
     confirmPassword : 
    z.string()
    .min(7, "Password must be at least 7 characters")
    .max(20, "Password cannot exceed 20 characters"),
})

export const changeFullNameSchema = z.object({
    fullName : 
    z.string()
    .trim()
    .min(3, "fullName must be at least 10 characters")
    .max(30, "fullName cannot exceed 30 characters"),
})


export const uploadVideoSchema = z.object({
    title : 
    z.string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(200, "Title cannot exceed 200 characters"),
    
    description :
    z.string()
    .trim() 
    .min(3, "Description must be at least 3 characters")
    .max(500, "Description cannot exceed 500 characters"),

})

export const videoParamsSchema = z.object({
    videoId: z.string().refine(
        (id) => mongoose.Types.ObjectId.isValid(id),
        "Invalid video ID"
    )
})


