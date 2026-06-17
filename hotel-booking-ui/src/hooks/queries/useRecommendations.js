import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../utils/queryKeys'

const BASE = '/api/recommendations'

// Personalized — requires auth (role: user). Enabled only when user is passed.
export const usePersonalizedHotels = (enabled = false) =>
  useQuery({
    queryKey: queryKeys.recommendations.personalized,
    queryFn: async () => {
      const { data } = await apiClient.get(`${BASE}/personalized`, { params: { count: 8 } })
      return data
    },
    enabled,
    staleTime: 5 * 60 * 1000,   // 5 min — personalized results are relatively stable
    retry: false,                 // don't retry 401s
  })

// Similar hotels for a given hotel page — always public
export const useSimilarHotels = (hotelId) =>
  useQuery({
    queryKey: queryKeys.recommendations.similar(hotelId),
    queryFn: async () => {
      const { data } = await apiClient.get(`${BASE}/similar/${hotelId}`, { params: { count: 4 } })
      return data
    },
    enabled: !!hotelId,
    staleTime: 10 * 60 * 1000,
  })

// Trending — public, shown on Home page
export const useTrendingHotels = () =>
  useQuery({
    queryKey: queryKeys.recommendations.trending,
    queryFn: async () => {
      const { data } = await apiClient.get(`${BASE}/trending`, { params: { count: 8 } })
      return data
    },
    staleTime: 10 * 60 * 1000,
  })

// Featured — public, shown to new / anonymous visitors
export const useFeaturedHotels = () =>
  useQuery({
    queryKey: queryKeys.recommendations.featured,
    queryFn: async () => {
      const { data } = await apiClient.get(`${BASE}/featured`, { params: { count: 8 } })
      return data
    },
    staleTime: 10 * 60 * 1000,
  })
