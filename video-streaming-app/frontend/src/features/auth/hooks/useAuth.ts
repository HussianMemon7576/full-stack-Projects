import { create } from 'zustand'
import { setAccessToken, setOnAuthFailure } from '@/lib/axios'
import { clearStoredUser, getStoredUser, setStoredUser, type StoredUser } from '@/utils/storage'
import { getUserIdFromToken } from '@/utils/jwt'
import * as authApi from '@/features/auth/api/authApi'
import type { LoginPayload, RegisterPayload } from '@/features/auth/types'

interface AuthState {
  user: StoredUser | null
  accessToken: string | null
  isInitializing: boolean
  hasInitialized: boolean
  initAuth: () => Promise<void>
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
  updateUser: (user: StoredUser) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: getStoredUser(),
  accessToken: null,
  isInitializing: true,
  hasInitialized: false,

  clearSession: () => {
    setAccessToken(null)
    clearStoredUser()
    set({ user: null, accessToken: null })
  },

  initAuth: async () => {
    if (get().hasInitialized) return
    set({ hasInitialized: true })

    setOnAuthFailure(() => {
      get().clearSession()
    })

    try {
      const data = await authApi.refreshAccessToken()
      const nextToken = data.accessToken
      setAccessToken(nextToken)
      const cached = getStoredUser()
      if (cached) {
        set({ user: cached, accessToken: nextToken, isInitializing: false })
      } else {
        // No cached profile - cannot invent /me. Clear token to avoid half-auth state.
        setAccessToken(null)
        set({ user: null, accessToken: null, isInitializing: false })
      }
    } catch {
      get().clearSession()
      set({ isInitializing: false })
    }
  },

  login: async (payload) => {
    const data = await authApi.login(payload)
    setAccessToken(data.accessToken)
    setStoredUser(data.user)
    set({ user: data.user, accessToken: data.accessToken })
  },

  register: async (payload) => {
    const data = await authApi.register(payload)
    setAccessToken(data.accessToken)
    setStoredUser(data.user)
    set({ user: data.user, accessToken: data.accessToken })
  },

  logout: async () => {
    try {
      await authApi.logout()
    } finally {
      get().clearSession()
    }
  },

  updateUser: (user) => {
    setStoredUser(user)
    set({ user })
  },
}))

export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const accessToken = useAuthStore((s) => s.accessToken)
  const isInitializing = useAuthStore((s) => s.isInitializing)
  const login = useAuthStore((s) => s.login)
  const register = useAuthStore((s) => s.register)
  const logout = useAuthStore((s) => s.logout)
  const updateUser = useAuthStore((s) => s.updateUser)

  return {
    user,
    accessToken,
    userId: getUserIdFromToken(accessToken),
    isAuthenticated: !!user && !!accessToken,
    isInitializing,
    login,
    register,
    logout,
    updateUser,
  }
}
