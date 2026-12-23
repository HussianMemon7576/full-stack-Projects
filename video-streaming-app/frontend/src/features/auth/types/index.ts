export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  fullName: string
  email: string
  password: string
}

export interface LoginData {
  user: {
    fullName: string
    username: string
    email: string
    avatar: { url: string; public_id: string }
  }
  accessToken: string
}

export interface RegisterData extends LoginData {}

export interface RefreshData {
  accessToken: string
}

export interface UserProfile {
  fullName: string
  username: string
  email: string
  avatar: { url: string; public_id: string }
  coverImage?: { url: string; public_id?: string }
}
