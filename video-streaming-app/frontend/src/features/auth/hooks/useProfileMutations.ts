import { useMutation } from '@tanstack/react-query'
import * as authApi from '@/features/auth/api/authApi'
import { useAuthStore } from './useAuth'

export function useChangePassword() {
  return useMutation({
    mutationFn: authApi.changePassword,
  })
}

export function useChangeFullName() {
  const updateUser = useAuthStore((s) => s.updateUser)
  const user = useAuthStore((s) => s.user)
  return useMutation({
    mutationFn: authApi.changeFullName,
    onSuccess: (data) => {
      if (user) updateUser({ ...user, ...data.user })
    },
  })
}

export function useChangeAvatar() {
  const updateUser = useAuthStore((s) => s.updateUser)
  const user = useAuthStore((s) => s.user)
  return useMutation({
    mutationFn: authApi.changeAvatar,
    onSuccess: (data) => {
      if (user) updateUser({ ...user, ...data.user })
    },
  })
}

export function useUploadCoverImage() {
  const updateUser = useAuthStore((s) => s.updateUser)
  const user = useAuthStore((s) => s.user)
  return useMutation({
    mutationFn: authApi.uploadCoverImage,
    onSuccess: (data) => {
      if (user) updateUser({ ...user, ...data.user })
    },
  })
}

export function useChangeCoverImage() {
  const updateUser = useAuthStore((s) => s.updateUser)
  const user = useAuthStore((s) => s.user)
  return useMutation({
    mutationFn: authApi.changeCoverImage,
    onSuccess: (data) => {
      if (user) updateUser({ ...user, ...data.user })
    },
  })
}
