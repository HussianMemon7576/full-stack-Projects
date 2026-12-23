import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import { clearStoredUser } from '@/utils/storage'

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string

// In-memory access token (never persisted)
let accessToken: string | null = null
let isRefreshing = false
let refreshQueue: Array<(token: string | null) => void> = []
let onAuthFailure: (() => void) | null = null

export function getAccessToken() {
  return accessToken
}
export function setAccessToken(token: string | null) {
  accessToken = token
}
export function setOnAuthFailure(cb: (() => void) | null) {
  onAuthFailure = cb
}

function flushQueue(token: string | null) {
  refreshQueue.forEach((cb) => cb(token))
  refreshQueue = []
}

export const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

interface RefreshResponse {
  data?: { accessToken?: string }
}

async function requestRefresh(): Promise<string | null> {
  try {
    const res = await axios.post<RefreshResponse>(
      `${BASE_URL}/auth/refreshAcessToken`,
      {},
      { withCredentials: true },
    )
    const token = res.data?.data?.accessToken ?? null
    if (token) {
      setAccessToken(token)
      return token
    }
    return null
  } catch {
    return null
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    const status = error.response?.status
    const url = original?.url ?? ''

    // Do not try to refresh the refresh call itself or login/register
    const isAuthCall =
      url.includes('/auth/refreshAcessToken') ||
      url.includes('/auth/login') ||
      url.includes('/auth/register')

    if (status === 401 && original && !original._retry && !isAuthCall) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push((token) => {
            if (!token) {
              reject(error)
              return
            }
            original.headers = original.headers ?? {}
            original.headers.Authorization = `Bearer ${token}`
            resolve(api(original))
          })
        })
      }

      original._retry = true
      isRefreshing = true
      const newToken = await requestRefresh()
      isRefreshing = false
      flushQueue(newToken)

      if (newToken) {
        original.headers = original.headers ?? {}
        original.headers.Authorization = `Bearer ${newToken}`
        return api(original)
      }

      // Refresh failed: clear session
      setAccessToken(null)
      clearStoredUser()
      onAuthFailure?.()
    }

    return Promise.reject(error)
  },
)

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; data?: unknown } | undefined
    if (data?.message) return data.message
    if (err.message) return err.message
  }
  if (err instanceof Error) return err.message
  return fallback
}
