import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../utils/queryKeys'

const fetchCurrentRate = async () => {
  const { data } = await apiClient.get('/api/commission/current')
  return data
}

export const useCurrentCommissionRate = () =>
  useQuery({
    queryKey: queryKeys.commission.current,
    queryFn: fetchCurrentRate,
  })

const fetchCommissionSummary = async (year) => {
  const { data } = await apiClient.get('/api/commission/summary', { params: { year } })
  return data
}

export const useCommissionSummary = (year) =>
  useQuery({
    queryKey: queryKeys.commission.summary(year),
    queryFn: () => fetchCommissionSummary(year),
  })

export const useUpdateCommissionRate = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (rate) => apiClient.put('/api/commission/rate', { rate }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.commission.current })
      queryClient.invalidateQueries({ queryKey: ['commission', 'summary'] })
    },
  })
}
