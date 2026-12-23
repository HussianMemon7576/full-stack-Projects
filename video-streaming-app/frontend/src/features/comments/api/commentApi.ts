import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'

export interface CommentUser {
  _id: string
  fullName: string
  username: string
  avatar?: { url?: string }
}

export interface CommentItem {
  _id: string
  user: CommentUser
  content: string
  targetId: string
  targetType: 'Video' | 'Tweet'
  createdAt: string
  updatedAt: string
}

export interface CommentsData {
  comments: CommentItem[]
  nextCursor: string | null
  hasMore: boolean
}

export async function getComments(targetType: 'Video' | 'Tweet', targetId: string, cursor?: string): Promise<CommentsData> {
  const res = await api.get<ApiResponse<CommentsData>>(`/comments/get-comments/${targetType}/${targetId}`, {
    params: cursor ? { cursor } : undefined,
  })
  return res.data.data
}

export async function createComment(payload: { content: string; targetId: string; targetType: 'Video' | 'Tweet' }) {
  const res = await api.post<ApiResponse<{ comment: CommentItem }>>('/comments/create-comment', payload)
  return res.data.data.comment
}

export async function deleteComment(commentId: string, type: 'Video' | 'Tweet') {
  const res = await api.delete<ApiResponse<null>>(`/comments/delete-Comment/${commentId}/${type}`)
  return res.data
}
