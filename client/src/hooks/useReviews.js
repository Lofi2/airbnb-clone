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
      qc.invalidateQueries({ queryKey: ['listings'] })
    },
  })
}

export function useUpdateReview(listingId) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...payload }) => {
      const { data } = await api.put(`/reviews/${id}`, payload)
      return data.review
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', listingId] })
      qc.invalidateQueries({ queryKey: ['listing', listingId] })
      // A changed rating moves the listing's avgRating shown on the home grid.
      qc.invalidateQueries({ queryKey: ['listings'] })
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
      qc.invalidateQueries({ queryKey: ['listings'] })
    },
  })
}
