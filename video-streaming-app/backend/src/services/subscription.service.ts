import { createSubscription, deleteSubscription, findSubscription, getSubscribedChannelsDAO } from "../dao/subscription.opretions.js";
import { findUserByIdwithoutPassword } from "../dao/auth.opretions.js";
import { ApiError } from "../utils/ApiError.js";

export async function toggleSubscriptionService(subscriberId: string, channelId: string) {
    if (subscriberId === channelId) {
        throw new ApiError(400, "You cannot subscribe to your own channel")
    }

    const channel = await findUserByIdwithoutPassword(channelId)
    if (!channel) {
        throw new ApiError(404, "Channel not found")
    }

    const existing = await findSubscription(subscriberId, channelId)
    if (existing) {
        await deleteSubscription(subscriberId, channelId)
        return { subscribed: false }
    }

    await createSubscription(subscriberId, channelId)
    return { subscribed: true }
}

export async function getSubscribedChannelsService(subscriberId: string) {
    const list = await getSubscribedChannelsDAO(subscriberId)
    return { subscriptions: list }
}
