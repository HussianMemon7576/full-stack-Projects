import { Router } from "express";
import { loginSchema, registerSchema } from "../validation/auth.validation.js";
import {upload} from "../middlewares/file.middleware.js"
import { parseSchema } from "../middlewares/parseSchema.js";
import { loginUser, logoutUser, refreshAccessToken, register, userProfile } from "../controllers/auth.controller.js";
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

// => Profile route - protected
router.route("/profile").post(verifyJwt,userProfile)
export default router

