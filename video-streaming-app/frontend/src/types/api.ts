export interface ApiResponse<T> {
  statusCode: number
  message: string
  data: T
  success: boolean
}

export interface ApiErrorPayload {
  statusCode: number
  message: string
  data: unknown
  success: false
}

export interface UserProfile {
  fullName: string
  username: string
  email: string
  avatar: { url: string; public_id: string }
  coverImage?: { url: string; public_id?: string }
}

export interface AuthSession {
  user: UserProfile
  accessToken: string
}
