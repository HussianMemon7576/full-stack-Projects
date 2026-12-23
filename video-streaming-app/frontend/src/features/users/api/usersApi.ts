import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { ChannelProfileData } from '../types'

export async function getChannelProfile(username: string): Promise<ChannelProfileData> {
  const res = await api.get<ApiResponse<ChannelProfileData>>(`/auth/c/${encodeURIComponent(username)}`)
  return res.data.data
}
