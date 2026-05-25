import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api, { setTokens, clearTokens } from '@/lib/api'

interface User {
  id: number
  full_name: string
  email: string
  role: 'super_admin' | 'editor' | 'moderator'
  is_active: boolean
  avatar_url?: string
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  fetchMe: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          const res = await api.post('/auth/login', { email, password })
          setTokens(res.data.access_token, res.data.refresh_token)
          set({ user: res.data.user, isAuthenticated: true, isLoading: false })
        } catch (error: any) {
          set({ isLoading: false })
          throw new Error(error.response?.data?.error || 'Login failed')
        }
      },

      logout: () => {
        clearTokens()
        set({ user: null, isAuthenticated: false })
      },

      fetchMe: async () => {
        try {
          const res = await api.get('/auth/me')
          set({ user: res.data.user, isAuthenticated: true })
        } catch {
          clearTokens()
          set({ user: null, isAuthenticated: false })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
)
