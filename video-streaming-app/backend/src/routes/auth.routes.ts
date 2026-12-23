import { Router } from "express";
import { changeFullNameSchema, chnagePasswordSchema, loginSchema, registerSchema } from "../validation/auth.validation.js";
import {upload} from "../middlewares/file.middleware.js"
import { parseSchema } from "../middlewares/parseSchema.js";
import { changeAvatar, changeFullName, changePassword, channelProfile, clearWatchHistory, deleteWatchHistoryItem, getCurrentUser, loginUser, logoutUser, refreshAccessToken, register, UpdateCoverImage, uploadCoverImage, userWatchHistory, } from "../controllers/auth.controller.js";
import { verifyJwt } from "../middlewares/auth.middleware.js";

const router = Router()

// Post Api

// =>  Register route 
router.route("/register").post(parseSchema(registerSchema),register)

// => Login route
router.route("/login").post(parseSchema(loginSchema),loginUser)

// => Logout route - protected
router.route("/logout").post(verifyJwt,logoutUser)

// => refreshAcessToken router
router.route("/refreshAcessToken").post(refreshAccessToken)

// => change password route - protected
router.route("/change-password").patch(verifyJwt, parseSchema(chnagePasswordSchema),changePassword)
// => change avatar route - protected
router.route("/change-avatar").patch(verifyJwt, upload.single("avatar"), changeAvatar)
// change fullName route - protected
router.route("/change-fullName").patch(verifyJwt, parseSchema(changeFullNameSchema), changeFullName)
// => upload CoverImage route => protected

router.route("/upload-coverImage").post(verifyJwt,upload.single("coverImage"),uploadCoverImage)
// => change CoverImage route - protected
router.route("/change-coverImage").patch(verifyJwt, upload.single("coverImage"), UpdateCoverImage)
// => Profile route - protected
router.route("/c/watchHistory").get(verifyJwt,userWatchHistory)
router.route("/c/watchHistory").delete(verifyJwt,clearWatchHistory)
router.route("/c/watchHistory/:videoId").delete(verifyJwt,deleteWatchHistoryItem)

router.route("/c/:username").get(verifyJwt,channelProfile)
router.route("/me").get(verifyJwt,getCurrentUser)
export default router
