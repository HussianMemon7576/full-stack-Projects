import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'

export interface ToggleSubscriptionData {
  subscribed: boolean
}

export async function toggleSubscription(channelId: string): Promise<ToggleSubscriptionData> {
  const res = await api.post<ApiResponse<ToggleSubscriptionData>>('/subscriptions/toggle', { channelId })
  return res.data.data
}
