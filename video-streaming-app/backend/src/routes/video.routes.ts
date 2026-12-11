import express from "express";
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/file.middleware.js";

const router = express.Router()

router.route("/upload-video").post(verifyJwt,upload.fields([{name: "Thumbnail", maxCount: 1 } , {name:"video" , maxCount:1}]))

export default router