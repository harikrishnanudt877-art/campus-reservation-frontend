import { useMemo, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { apiClient } from '../lib/api-client'
import { AuthContext, type AuthContextValue, type CampusUser } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { data: user = null, isPending } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        const response = await apiClient.get<{ data: { user: CampusUser } }>('/auth/me')
        return response.data.data.user
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) return null
        throw error
      }
    },
    retry: false,
    staleTime: Infinity,
  })
  const value = useMemo<AuthContextValue>(() => ({
    user,
    isLoading: isPending,
    async signIn(credentials) {
      const response = await apiClient.post<{ data: { user: CampusUser } }>('/auth/login', credentials)
      queryClient.setQueryData(['auth', 'me'], response.data.data.user)
      // The login response already contains the authenticated user. Invalidate only
      // user-scoped data that must be refreshed after sign-in; avoid refetching
      // public campus-directory data and unrelated inactive queries.
      await queryClient.invalidateQueries({ queryKey: ['reservations'] })
    },
    async signOut() {
      try {
        await apiClient.post('/auth/logout')
      } finally {
        queryClient.clear()
        queryClient.setQueryData(['auth', 'me'], null)
      }
    },
    async updateProfile(name) {
      const response = await apiClient.patch<{ data: { user: CampusUser } }>('/auth/me', { name })
      queryClient.setQueryData(['auth', 'me'], response.data.data.user)
    },
  }), [user, isPending, queryClient])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
