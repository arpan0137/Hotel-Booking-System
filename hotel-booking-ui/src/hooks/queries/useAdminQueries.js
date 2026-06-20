import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

const fetchPendingRequests = async () => {
  const { data } = await apiClient.get('/api/admin/requests');
  return data;
};

const fetchAllUsers = async () => {
  const { data } = await apiClient.get('/api/admin/users');
  return data;
};

export const useAdminPendingRequests = (enabled = true) => {
  return useQuery({
    queryKey: queryKeys.admin.pendingRequests,
    queryFn: fetchPendingRequests,
    enabled,
  });
};

export const useAdminAllUsers = (enabled = true) => {
  return useQuery({
    queryKey: queryKeys.admin.allUsers,
    queryFn: fetchAllUsers,
    enabled,
  });
};

const fetchHotelOwnership = async () => {
  const { data } = await apiClient.get('/api/admin/hotel-ownership');
  return data;
};

export const useHotelOwnership = (enabled = true) => {
  return useQuery({
    queryKey: queryKeys.admin.hotelOwnership,
    queryFn: fetchHotelOwnership,
    enabled,
  });
};
