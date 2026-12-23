import express from "express"
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { parseSchema } from "../middlewares/parseSchema.js";
import { toggleSubscriptionSchema } from "../validation/subscription.validation.js";
import { getSubscribedChannels, toggleSubscription } from "../controllers/subscription.controller.js";

const router = express.Router()

router.route("/toggle").post(verifyJwt, parseSchema(toggleSubscriptionSchema), toggleSubscription)
router.route("/my-channels").get(verifyJwt, getSubscribedChannels)

export default router
