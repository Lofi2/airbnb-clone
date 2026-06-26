import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

export function useMyTrips(enabled = true) {
  return useQuery({
    queryKey: ['bookings', 'me'],
    enabled,
    queryFn: async () => {
      const { data } = await api.get('/bookings/me')
      return data.bookings
    },
  })
}

export function useHostBookings(enabled = true) {
  return useQuery({
    queryKey: ['bookings', 'host'],
    enabled,
    queryFn: async () => {
      const { data } = await api.get('/bookings/host')
      return data.bookings
    },
  })
}

export function useCreateBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post('/bookings', payload)
      return data.booking
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  })
}

export function useCancelBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.patch(`/bookings/${id}/cancel`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  })
}
