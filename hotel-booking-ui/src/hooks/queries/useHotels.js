import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

const fetchHotels = async (params) => {
  const searchParams = new URLSearchParams(params);
  
  // Clean up undefined or empty params
  for (const [key, value] of searchParams.entries()) {
    if (value === undefined || value === null || value === '') {
      searchParams.delete(key);
    }
  }

  const { data } = await apiClient.get(`/api/hotels/search?${searchParams.toString()}`);
  return data;
};

export const useHotelsSearch = (searchParams, options = {}) => {
  return useQuery({
    queryKey: queryKeys.hotels.search(searchParams),
    queryFn: () => fetchHotels(searchParams),
    ...options,
  });
};
