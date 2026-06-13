import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

const fetchRoomCategories = async (hotelId) => {
  const { data } = await apiClient.get(`/api/RoomCategories/Hotel/${hotelId}`);
  return data.data; // API returns { data: [...] }
};

export const useRoomCategories = (hotelId, options = {}) => {
  return useQuery({
    queryKey: queryKeys.roomCategories.hotel(hotelId),
    queryFn: () => fetchRoomCategories(hotelId),
    enabled: !!hotelId,
    ...options,
  });
};
