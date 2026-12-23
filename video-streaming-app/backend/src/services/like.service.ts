import { createLike, findUserlike, getLikeCountsDAO } from "../dao/like.opretion.js";
import { findTweetbyId } from "../dao/tweet.opretion.js";
import { findVideobyId } from "../dao/video.opretion.js";
import { findCommentById } from "../dao/comment.opretions.js";
import { ApiError } from "../utils/ApiError.js";

export async function toggleLikeService(targetId : string , targetType : string , type : string , id:string) {
try {
    
const checkuser = await findUserlike(id, targetId, targetType);
if (!checkuser) {
    const create = await createLike(id, targetId, targetType, type);

    return {
        message: `${type} added successfully`,
        userLike: create
    };
}

if (checkuser.type === type) {
    await checkuser.deleteOne();

    return {
        message: `${type} removed successfully`,
        userLike: null
    };
}

checkuser.type = type;
await checkuser.save();

return {
    message: `${type} updated successfully`,
    userLike: checkuser
};
} catch (error : any) {
        if (error.code === 11000) {
        throw new ApiError(
            409,
            "You have already reacted to this content"
        );
    }

    throw error;

}
}

export async function getLikeStatusService(targetId:string , targetType:string , userId:string) {

    let target;
    if(targetType === "Video"){
        target = await findVideobyId(targetId)
    } else if(targetType === "Tweet"){
        target = await findTweetbyId(targetId)
    } else if(targetType === "Comment"){
        target = await findCommentById(targetId)
    }

    if(!target){
        throw new ApiError(404 , `${targetType} not found`)
    }

    const counts = await getLikeCountsDAO(targetId , targetType)
    const userLike = await findUserlike(userId , targetId , targetType)

    return {
        likes : counts.likes,
        dislikes : counts.dislikes,
        userLike : userLike
    }
}
