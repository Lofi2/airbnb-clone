import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

const ME_KEY = ['auth', 'me']

/** Current user query. Returns null (not an error) when not logged in. */
export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        const { data } = await api.get('/auth/me')
        return data.user
      } catch (err) {
        if (err?.response?.status === 401) return null
        throw err
      }
    },
  })
}

export function useLogin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (credentials) => {
      const { data } = await api.post('/auth/login', credentials)
      return data.user
    },
    onSuccess: (user) => qc.setQueryData(ME_KEY, user),
  })
}

export function useRegister() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post('/auth/register', payload)
      return data.user
    },
    onSuccess: (user) => qc.setQueryData(ME_KEY, user),
  })
}

export function useLogout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => {
      qc.setQueryData(ME_KEY, null)
      // Drop user-specific cached data; public listings don't depend on auth.
      qc.invalidateQueries({ queryKey: ['bookings'] })
    },
  })
}
