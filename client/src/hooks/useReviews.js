import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

export function useReviews(listingId) {
  return useQuery({
    queryKey: ['reviews', listingId],
    enabled: !!listingId,
    queryFn: async () => {
      const { data } = await api.get(`/listings/${listingId}/reviews`)
      return data.reviews
    },
  })
}

export function useCreateReview(listingId) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post(`/listings/${listingId}/reviews`, payload)
      return data.review
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', listingId] })
      qc.invalidateQueries({ queryKey: ['listing', listingId] })
    },
  })
}

export function useDeleteReview(listingId) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.delete(`/reviews/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', listingId] })
      qc.invalidateQueries({ queryKey: ['listing', listingId] })
    },
  })
}
