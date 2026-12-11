import mongoose from "mongoose";
import bcrypt from "bcrypt"

const userSchema = new mongoose.Schema(
    {
        username : {
            type : String,
            unique : true,
            trim : true
        } ,
        email : {
            type : String,
            required : true,
            unique : true,
            lowercase: true,
            trim: true,
            index: true
        },
        password : {
            type : String,
            required: true,
            minlength: [8 , "Password must be at least 8 characters long"],
        },
          fullName : {
            type : String,
            required: true,
            trim : true
        } ,
        
    avatar: {
    url: {
        type: String,
        required: true
    },
    public_id: {
        type: String,
        required: true
    },
    },
    
    coverImage: {
    url: {
        type: String,

    },
    public_id: {
        type: String,
       
    },
    },
    fullNameChangedAt : {
        type : Date,
        default : null
    }
    // fix the bug

    },
    {timestamps:true}

)

userSchema.pre("save", async function(){
   if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password,10)
 
})

userSchema.methods.isPasswordCorrect = async function (password:string) : Promise<boolean> {
    return await bcrypt.compare(password,this.password)
}
export const User = mongoose.model("User",userSchema) 