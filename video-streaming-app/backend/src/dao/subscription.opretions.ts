import mongoose from "mongoose";
import { Subscription } from "../models/subscription.model.js";

export async function findSubscription(subscriberId: string, channelId: string) {
    return await Subscription.findOne({ subscriber: subscriberId, channel: channelId })
}

export async function createSubscription(subscriberId: string, channelId: string) {
    return await Subscription.create({ subscriber: subscriberId, channel: channelId })
}

export async function deleteSubscription(subscriberId: string, channelId: string) {
    return await Subscription.findOneAndDelete({ subscriber: subscriberId, channel: channelId })
}

export async function getSubscribedChannelsDAO(subscriberId: string) {
    return await Subscription.find({ subscriber: subscriberId })
        .sort({ createdAt: -1 })
        .populate({ path: "channel", select: "fullName username avatar" })
        .lean()
}
