import { api } from "@/lib/axios"
import type { ApiResponse } from "@/types/api"
import type { ChannelVideosData, HomeVideosData, Video, VideoDetailData } from "../types"

export async function getHomeVideos(cursor?: string): Promise<HomeVideosData> {
  const res = await api.get<ApiResponse<HomeVideosData>>("/video/home", {
    params: cursor ? { cursor } : undefined,
  })
  return res.data.data
}

export async function getChannelVideos(channelId: string, cursor?: string): Promise<ChannelVideosData> {
  const res = await api.get<ApiResponse<ChannelVideosData>>(`/video/get-all-videos/${channelId}`, {
    params: cursor ? { cursor } : undefined,
  })
  return res.data.data
}

export async function getVideo(videoId: string): Promise<VideoDetailData> {
  const res = await api.get<ApiResponse<VideoDetailData>>(`/video/get-Video/${videoId}`)
  return res.data.data
}

export async function uploadVideo(
  payload: { title: string; description: string; thumbnail: File; video: File },
  onProgress?: (percent: number) => void,
): Promise<Video> {
  const form = new FormData()
  form.append("title", payload.title)
  form.append("description", payload.description)
  form.append("thumbnail", payload.thumbnail)
  form.append("video", payload.video)
  const res = await api.post<ApiResponse<{ data: Video }>>("/video/upload-video", form, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (!onProgress) return
      const total = e.total ?? 0
      if (total > 0) onProgress(Math.round((e.loaded * 100) / total))
    },
  })
  return res.data.data.data
}

export async function deleteVideo(videoId: string): Promise<Video> {
  const res = await api.delete<ApiResponse<{ data: Video }>>(`/video/delete-video/${videoId}`)
  return res.data.data.data
}

export async function getRelatedVideos(videoId: string, cursor?: string): Promise<HomeVideosData> {
  const res = await api.get<ApiResponse<HomeVideosData>>(`/video/related/${videoId}`, {
    params: cursor ? { cursor } : undefined,
  })
  return res.data.data
}

export interface SearchData {
  videos: Video[]
  channels: Array<{ _id: string; fullName: string; username: string; avatar?: { url?: string } }>
}

export async function search(query: string): Promise<SearchData> {
  const res = await api.get<ApiResponse<SearchData>>("/video/search", { params: { q: query } })
  return res.data.data
}
