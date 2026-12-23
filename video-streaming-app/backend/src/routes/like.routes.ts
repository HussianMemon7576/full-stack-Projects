import { verify } from "crypto";
import express from "express"
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { getLikeStatus, toggleLike } from "../controllers/like.controller.js";
import { parseSchema } from "../middlewares/parseSchema.js";
import { likeStatusParamsSchema, toggleLikeSchema } from "../validation/like.validation.js";

const router = express.Router()

router.route("/toggle").post(verifyJwt ,  parseSchema(toggleLikeSchema), toggleLike)
router.route("/status/:targetType/:targetId").get(verifyJwt , parseSchema(likeStatusParamsSchema , "params"), getLikeStatus)

export default router
