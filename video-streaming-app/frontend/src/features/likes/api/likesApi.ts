import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'

export type LikeTargetType = 'Video' | 'Tweet' | 'Comment'
export type LikeType = 'like' | 'dislike'

export interface ToggleLikePayload {
  targetId: string
  targetType: LikeTargetType
  type: LikeType
}

export interface ToggleLikeData {
  userLike: { _id: string; targetId: string; targetType: string; type: LikeType } | null
}

export interface LikeStatusData {
  likes: number
  dislikes: number
  userLike: { _id: string; targetId: string; targetType: string; type: LikeType } | null
}

export async function toggleLike(payload: ToggleLikePayload): Promise<ToggleLikeData> {
  const res = await api.post<ApiResponse<ToggleLikeData>>('/likes/toggle', payload)
  return res.data.data
}

export async function getLikeStatus(targetType: LikeTargetType, targetId: string): Promise<LikeStatusData> {
  const res = await api.get<ApiResponse<LikeStatusData>>(`/likes/status/${targetType}/${targetId}`)
  return res.data.data
}
