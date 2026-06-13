import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';
import { toast } from 'sonner';

export const useAdminActionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, action }) => {
      const { data } = await apiClient.put(`/api/admin/${action}/${id}`);
      return data;
    },
    onSuccess: () => {
      toast.success('Action successful!');
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.pendingRequests });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.allUsers });
    },
    onError: () => {
      toast.error('Action failed.');
    }
  });
};
