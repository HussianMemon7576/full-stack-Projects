import { verify } from "crypto";
import express from "express"
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { parseSchema } from "../middlewares/parseSchema.js";
import { commentParamsSchema, createCommentSchema, getCommentsParamsSchema, getCommentsQuerySchema } from "../validation/comment.validation.js";
import { createComment, deleteComment, getComments } from "../controllers/comment.controller.js";

const router  = express.Router()
router.route("/create-comment").post(verifyJwt,parseSchema(createCommentSchema),createComment)
router.route("/delete-Comment/:CommentId/:type").delete(verifyJwt,parseSchema(commentParamsSchema , "params"),deleteComment)
router.route("/get-comments/:targetType/:targetId").get(verifyJwt, parseSchema(getCommentsParamsSchema , "params"), getComments)
export default router
