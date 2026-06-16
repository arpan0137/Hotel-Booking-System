import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

// ── Hotel Admin ──────────────────────────────────────────────────────────────

const fetchDashboardStats = async (year) => {
  const { data } = await apiClient.get('/api/dashboard/stats', { params: { year } });
  return data;
};

export const useDashboardStats = (year) => {
  return useQuery({
    queryKey: queryKeys.dashboard.stats(year),
    queryFn: () => fetchDashboardStats(year),
  });
};

// ── Super Admin ──────────────────────────────────────────────────────────────

const fetchAdminStats = async (year) => {
  const { data } = await apiClient.get('/api/dashboard/admin-stats', { params: { year } });
  return data;
};

export const useAdminStats = (year) => {
  return useQuery({
    queryKey: queryKeys.dashboard.adminStats(year),
    queryFn: () => fetchAdminStats(year),
  });
};

// ── Shared ───────────────────────────────────────────────────────────────────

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
