import z, { email } from "zod"






const registerSchema  = z.object({
  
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






export {registerSchema}