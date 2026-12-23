import express from "express";
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/file.middleware.js";
import { uploadVideoSchema, videoParamsSchema } from "../validation/auth.validation.js";
import { parseSchema } from "../middlewares/parseSchema.js";
import { deleteVideo, getAllHomeVideos, getAllVideos, getRelatedVideos, getVideo, searchVideos, uploadVideo } from "../controllers/video.controller.js";
const router = express.Router()

router.route("/upload-video").post(verifyJwt,upload.fields([{ name: "thumbnail", maxCount: 1 },{ name: "video", maxCount: 1 }]), parseSchema(uploadVideoSchema),uploadVideo);
router.route("/delete-video/:videoId").delete(verifyJwt,parseSchema(videoParamsSchema, "params"),deleteVideo);
router.route("/get-Video/:videoId").get(verifyJwt,getVideo)
router.route("/get-all-videos/:channelId").get(verifyJwt,getAllVideos)
router.route("/home").get(verifyJwt , getAllHomeVideos)
router.route("/related/:videoId").get(verifyJwt, getRelatedVideos)
router.route("/search").get(verifyJwt, searchVideos)
export default router
