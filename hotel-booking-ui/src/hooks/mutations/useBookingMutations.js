import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';
import { toast } from 'sonner';

export const useCancelBookingMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingId) => {
      const { data } = await apiClient.patch(`/api/bookings/${bookingId}/cancel`);
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Booking cancelled. Refund of ₹${data.refundAmount.toLocaleString()} will be processed.`);
      // Invalidate both user bookings and specific booking details
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to cancel booking.');
    }
  });
};

export const useCreateBookingMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingData) => {
      const { data } = await apiClient.post('/api/bookings', bookingData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
};

export const useCreatePaymentOrderMutation = () => {
  return useMutation({
    mutationFn: async ({ bookingId }) => {
      const { data } = await apiClient.post('/api/payments/create-order', { bookingId });
      return data;
    }
  });
};

export const useVerifyPaymentMutation = () => {
  return useMutation({
    mutationFn: async (paymentData) => {
      const { data } = await apiClient.post('/api/payments/verify', paymentData);
      return data;
    }
  });
};
