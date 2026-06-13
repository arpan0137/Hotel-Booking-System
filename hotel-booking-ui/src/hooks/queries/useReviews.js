import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

const fetchReviews = async (hotelId) => {
  const { data } = await apiClient.get(`/api/reviews/hotel/${hotelId}`);
  return data;
};

export const useReviews = (hotelId, options = {}) => {
  return useQuery({
    queryKey: queryKeys.reviews.hotel(hotelId),
    queryFn: () => fetchReviews(hotelId),
    enabled: !!hotelId,
    ...options,
  });
};
