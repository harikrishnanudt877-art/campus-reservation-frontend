import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // General campus directory data can be reused briefly between pages.
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
      networkMode: 'online',
    },
    mutations: {
      retry: 0,
    },
  },
})
