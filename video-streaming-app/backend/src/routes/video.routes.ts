import express from "express";
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/file.middleware.js";
import { uploadVideoSchema } from "../validation/auth.validation.js";
import { parseSchema } from "../middlewares/parseSchema.js";
import { deleteVideo, getVideo, uploadVideo } from "../controllers/video.controller.js";
const router = express.Router()

router.route("/upload-video").post(verifyJwt,upload.fields([{ name: "thumbnail", maxCount: 1 },{ name: "video", maxCount: 1 }]), parseSchema(uploadVideoSchema),uploadVideo);
router.route("/delete-video/:videoId").delete(verifyJwt,deleteVideo);
router.route("/get-Video/:videoId").get(verifyJwt,getVideo)
export default router