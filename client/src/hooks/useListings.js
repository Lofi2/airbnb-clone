import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

/** Paginated/filtered listings. `params` is an object of query params. */
export function useListings(params = {}) {
  return useQuery({
    queryKey: ['listings', params],
    queryFn: async () => {
      const { data } = await api.get('/listings', { params })
      return data
    },
  })
}

/** Distinct { city, country } pairs from real listings, for search autocomplete. */
export function useDestinations() {
  return useQuery({
    queryKey: ['destinations'],
    staleTime: 5 * 60 * 1000, // changes rarely; avoid refetching on every focus
    queryFn: async () => {
      const { data } = await api.get('/listings/destinations')
      return data.destinations
    },
  })
}

export function useListing(id) {
  return useQuery({
    queryKey: ['listing', id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await api.get(`/listings/${id}`)
      return data.listing
    },
  })
}

export function useMyListings(hostId) {
  return useQuery({
    queryKey: ['listings', { host: hostId }],
    enabled: !!hostId,
    queryFn: async () => {
      const { data } = await api.get('/listings', { params: { host: hostId, limit: 50 } })
      return data.items
    },
  })
}

export function useCreateListing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post('/listings', payload)
      return data.listing
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listings'] })
      // A new/removed listing can add or drop a destination — refresh autocomplete.
      qc.invalidateQueries({ queryKey: ['destinations'] })
    },
  })
}

export function useUpdateListing(id) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.put(`/listings/${id}`, payload)
      return data.listing
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listings'] })
      qc.invalidateQueries({ queryKey: ['listing', id] })
      qc.invalidateQueries({ queryKey: ['destinations'] })
    },
  })
}

export function useDeleteListing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.delete(`/listings/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listings'] })
      // A new/removed listing can add or drop a destination — refresh autocomplete.
      qc.invalidateQueries({ queryKey: ['destinations'] })
    },
  })
}
