import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

export const useCreateRoomCategoryMutation = (hotelId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (categoryData) => {
      const { data } = await apiClient.post(`/api/RoomCategories/Hotel/${hotelId}`, categoryData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.roomCategories.hotel(hotelId) });
    },
  });
};

export const useUpdateRoomCategoryMutation = (hotelId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...categoryData }) => {
      const { data } = await apiClient.put(`/api/RoomCategories/${id}`, categoryData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.roomCategories.hotel(hotelId) });
    },
  });
};

export const useDeleteRoomCategoryMutation = (hotelId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const { data } = await apiClient.delete(`/api/RoomCategories/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.roomCategories.hotel(hotelId) });
    },
  });
};
