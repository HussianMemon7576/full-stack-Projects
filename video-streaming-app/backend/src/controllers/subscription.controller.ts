import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { getSubscribedChannelsService, toggleSubscriptionService } from "../services/subscription.service.js";

export const toggleSubscription = asyncHandler(async function toggleSubscription(req: Request, res: Response) {
    const { id } = req.user
    const { channelId } = req.body
    const result = await toggleSubscriptionService(id, channelId)
    return res.status(200).json(new ApiResponse(200, result.subscribed ? "Subscribed successfully" : "Unsubscribed successfully", result))
})

export const getSubscribedChannels = asyncHandler(async function getSubscribedChannels(req: Request, res: Response) {
    const { id } = req.user
    const result = await getSubscribedChannelsService(id)
    return res.status(200).json(new ApiResponse(200, "Subscriptions fetched successfully", result))
})
