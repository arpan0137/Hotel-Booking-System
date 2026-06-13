import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

const fetchHotelDetails = async (id) => {
  const { data } = await apiClient.get(`/api/hotels/${id}`);
  return data;
};

export const useHotelDetails = (id, options = {}) => {
  return useQuery({
    queryKey: queryKeys.hotels.details(id),
    queryFn: () => fetchHotelDetails(id),
    enabled: !!id,
    ...options,
  });
};
