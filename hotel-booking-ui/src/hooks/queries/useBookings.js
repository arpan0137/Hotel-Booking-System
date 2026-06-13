import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';
import { useAuth } from '../../context/AuthContext';

const fetchUserBookings = async () => {
  const { data } = await apiClient.get('/api/bookings/my-bookings');
  return data;
};

export const useUserBookings = () => {
  const { user } = useAuth(); // Only run if user exists

  return useQuery({
    queryKey: queryKeys.bookings.user(user?.id || 'me'),
    queryFn: fetchUserBookings,
    enabled: !!user,
  });
};
