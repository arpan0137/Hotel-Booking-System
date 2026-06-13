import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

const fetchDashboardStats = async () => {
  const { data } = await apiClient.get('/api/dashboard/stats');
  return data;
};

export const useDashboardStats = () => {
  return useQuery({
    queryKey: queryKeys.dashboard.admin,
    queryFn: fetchDashboardStats,
  });
};

const fetchMyHotels = async () => {
  const { data } = await apiClient.get('/api/hotels/my');
  return data;
};

export const useMyHotels = () => {
  return useQuery({
    queryKey: queryKeys.hotels.all,
    queryFn: fetchMyHotels,
  });
};
