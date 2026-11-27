import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { enquiriesApi } from '../api/enquiries';
import { Enquiry } from '../types';

export const ENQUIRIES_QUERY_KEY = ['enquiries'];

export function useEnquiries() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ENQUIRIES_QUERY_KEY,
    queryFn: () => enquiriesApi.getAll(),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: Enquiry['status'] }) =>
      enquiriesApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ENQUIRIES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => enquiriesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ENQUIRIES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return {
    ...query,
    enquiries: query.data || [],
    updateStatusMutation,
    deleteMutation,
    markStatus: updateStatusMutation.mutateAsync,
    isUpdating: updateStatusMutation.isPending,
    deleteEnquiry: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
