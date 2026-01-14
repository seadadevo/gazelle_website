import apiClient from '@/lib/api-client'
import { User } from '@/store/auth-store'

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginCredentials2 {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export interface AuthResponse {
  status: string
  message: string
  token: string
  data: {
    user: User
  }
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await apiClient.post('/auth/login', credentials)
    return data
  },

  register: async (registerData: RegisterData): Promise<AuthResponse> => {
    const { data } = await apiClient.post('/auth/register', registerData)
    return data
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout')
  },

  getMe: async (): Promise<User> => {
    const { data } = await apiClient.get('/auth/me')
    return data.data.user
  },

  updateProfile: async (profileData: Partial<User>): Promise<User> => {
    const { data } = await apiClient.patch('/auth/update-profile', profileData)
    return data.data.user
  },

  updatePassword: async (passwordData: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }): Promise<void> => {
    await apiClient.patch('/auth/update-password', passwordData)
  },
}
