import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

const fetchRoomCategories = async (hotelId, availabilityDate = null) => {
  const { data } = await apiClient.get(`/api/RoomCategories/Hotel/${hotelId}`, {
    params: availabilityDate ? { date: availabilityDate } : undefined,
  });

  return data.data; // API returns { data: [...] }
};

export const useRoomCategories = (hotelId, availabilityDate = null, options = {}) => {
  return useQuery({
    queryKey: queryKeys.roomCategories.hotel(hotelId, availabilityDate),
    queryFn: () => fetchRoomCategories(hotelId, availabilityDate),
    enabled: !!hotelId,
    ...options,
  });
};
