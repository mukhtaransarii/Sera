import { create } from "zustand"
import { login, logout, signup, me } from "@/lib/api/auth"
import type { AuthState } from '@/lib/types/types'

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: true, // true only while checking login, when the app opens

  // signup and login return the error text, or null if it worked
  signup: async (name, email, password) => {
    const data = await signup(name, email, password)
    if (!data.success) return data.message

    set({ user: data.user })
    return null
  },

  login: async (email, password) => {
    const data = await login(email, password)
    if (!data.success) return data.message

    set({ user: data.user })
    return null
  },

  logout: async () => {
    const data = await logout()
    if (data.success) set({ user: null })
  },

  me: async () => {
    const data = await me()
    set({ user: data.user ?? null, loading: false })
  },
}))
