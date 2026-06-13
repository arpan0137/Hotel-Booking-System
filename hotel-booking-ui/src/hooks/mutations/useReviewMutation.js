import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';
import { toast } from 'sonner';

const submitReview = async (reviewData) => {
  const { data } = await apiClient.post('/api/reviews', reviewData);
  return data;
};

export const useReviewMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitReview,
    onSuccess: (_, variables) => {
      // Invalidate both the reviews list and the hotel details (since rating changes)
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews.hotel(variables.hotelId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.hotels.details(variables.hotelId) });
    },
    onError: () => {
      toast.error('Failed to submit review');
    }
  });
};
