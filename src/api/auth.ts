import { apiClient } from './client'
import type { AuthResponse } from './types'

export type RegisterInput = {
  username: string
  email: string
  password: string
}

export type LoginInput = {
  identifier: string // e-mail
  password: string
}

export const register = async (input: RegisterInput) => {
  const { data } = await apiClient.post<AuthResponse>('/auth/local/register', input)
  return data
}

export const login = async (input: LoginInput) => {
  const { data } = await apiClient.post<AuthResponse>('/auth/local', input)
  return data
}
