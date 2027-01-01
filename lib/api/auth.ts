import { request } from '@/lib/api/request'

export const signup = (name: string, email: string, password: string) =>
  request('/api/auth/signup', 'POST', { name, email, password })

export const login = (email: string, password: string) =>
  request('/api/auth/login', 'POST', { email, password })

export const logout = () => request('/api/auth/logout')

export const me = () => request('/api/auth/me')
