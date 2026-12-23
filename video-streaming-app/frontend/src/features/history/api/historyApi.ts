import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { Video } from '@/features/videos/types'

export interface WatchHistoryData {
  watchHistory: Array<Video & { watchedAt?: string }>
}

export async function getWatchHistory(): Promise<WatchHistoryData> {
  const res = await api.get<ApiResponse<WatchHistoryData>>('/auth/c/watchHistory')
  return res.data.data
}

export async function clearWatchHistory(): Promise<void> {
  await api.delete<ApiResponse<null>>('/auth/c/watchHistory')
}

export async function deleteWatchHistoryItem(videoId: string): Promise<void> {
  await api.delete<ApiResponse<null>>(`/auth/c/watchHistory/${videoId}`)
}
