import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
    {
        refreshTokenHash : {
            type : String,
        
            default : null
        },

        ip : {
            type : String,
            required: true,
            
        },

        userAgent : {
            type : String,
            required: true,
            
        },

        revoked : {
            type : Boolean,
            default : false,
        },

        userId : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User"
        },

    },
    {timestamps : true}
)

sessionSchema.index(
    { refreshTokenHash: 1 },
    {
        unique: true,
        partialFilterExpression: {
            refreshTokenHash: { $type: "string" }
        }
    }
);

export const Session = mongoose.model("Session",sessionSchema)