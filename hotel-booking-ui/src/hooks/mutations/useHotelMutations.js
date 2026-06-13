import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';
import { toast } from 'sonner';

export const useCreateHotelMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (hotelData) => {
      const { data } = await apiClient.post('/api/hotels', hotelData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hotels.all });
    },
  });
};

export const useUpdateHotelMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...hotelData }) => {
      const { data } = await apiClient.put(`/api/hotels/${id}`, hotelData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hotels.all });
    },
  });
};

export const useDeleteHotelMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const { data } = await apiClient.delete(`/api/hotels/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hotels.all });
    },
  });
};

export const useUploadHotelImageMutation = () => {
  return useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await apiClient.post('/api/hotels/upload-image', formData);
      return data;
    },
  });
};
