import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { Playlist, PlaylistsListData, PlaylistDetailData } from '../types'

export async function createPlaylist(payload: { title: string; descripition: string }): Promise<Playlist> {
  const res = await api.post<ApiResponse<{ playlist: Playlist }>>('/playlist/create-playlist', payload)
  return res.data.data.playlist
}

export async function getUserPlaylists(userPlaylistId: string, cursor?: string, limit?: number): Promise<PlaylistsListData> {
  const res = await api.get<ApiResponse<PlaylistsListData>>(`/playlist/get-all-playlist/${userPlaylistId}`, {
    params: { ...(cursor ? { cursor } : {}), ...(limit ? { limit } : {}) },
  })
  return res.data.data
}

export async function getPlaylistDetails(playlistId: string): Promise<PlaylistDetailData> {
  const res = await api.get<ApiResponse<PlaylistDetailData>>(`/playlist/get-all-playlist-videos/${playlistId}`)
  return res.data.data
}

export async function updatePlaylist(playlistId: string, payload: { title?: string; descripition?: string }): Promise<Playlist> {
  const res = await api.patch<ApiResponse<{ playlist: Playlist }>>(`/playlist/update-playlist/${playlistId}`, payload)
  return res.data.data.playlist
}

export async function deletePlaylist(playlistId: string): Promise<void> {
  await api.delete(`/playlist/delete-playlist/${playlistId}`)
}

export async function addVideoToPlaylist(playlistId: string, videoId: string): Promise<Playlist> {
  const res = await api.post<ApiResponse<{ playlist: Playlist }>>(`/playlist/upload-video/${playlistId}/${videoId}`)
  return res.data.data.playlist
}

export async function removeVideoFromPlaylist(playlistId: string, videoId: string): Promise<void> {
  await api.delete(`/playlist/delete-video-playlist/${playlistId}/${videoId}`)
}
