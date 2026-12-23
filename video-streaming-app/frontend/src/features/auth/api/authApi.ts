import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { LoginData, LoginPayload, RegisterData, RegisterPayload, RefreshData, UserProfile } from '../types'

export async function login(payload: LoginPayload): Promise<LoginData> {
  const res = await api.post<ApiResponse<LoginData>>('/auth/login', payload)
  return res.data.data
}

export async function register(payload: RegisterPayload): Promise<RegisterData> {
  const res = await api.post<ApiResponse<RegisterData>>('/auth/register', payload)
  return res.data.data
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout')
}

export async function refreshAccessToken(): Promise<RefreshData> {
  const res = await api.post<ApiResponse<RefreshData>>('/auth/refreshAcessToken', {})
  return res.data.data
}

export async function changePassword(payload: { oldPassword: string; newPassword: string; confirmPassword: string }): Promise<{ user: UserProfile }> {
  const res = await api.patch<ApiResponse<{ user: UserProfile }>>('/auth/change-password', payload)
  return res.data.data
}

export async function changeFullName(payload: { fullName: string }): Promise<{ user: UserProfile }> {
  const res = await api.patch<ApiResponse<{ user: UserProfile }>>('/auth/change-fullName', payload)
  return res.data.data
}

export async function changeAvatar(file: File): Promise<{ user: UserProfile }> {
  const form = new FormData()
  form.append('avatar', file)
  const res = await api.patch<ApiResponse<{ user: UserProfile }>>('/auth/change-avatar', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

export async function uploadCoverImage(file: File): Promise<{ user: UserProfile }> {
  const form = new FormData()
  form.append('coverImage', file)
  const res = await api.post<ApiResponse<{ user: UserProfile }>>('/auth/upload-coverImage', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

export async function changeCoverImage(file: File): Promise<{ user: UserProfile }> {
  const form = new FormData()
  form.append('coverImage', file)
  const res = await api.patch<ApiResponse<{ user: UserProfile }>>('/auth/change-coverImage', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}
