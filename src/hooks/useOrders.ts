import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../api/orders';
import { Order } from '../types';

export const ORDERS_QUERY_KEY = ['orders'];

export function useOrders(options?: { status?: string; search?: string } | string, searchParam?: string) {
  const queryClient = useQueryClient();

  const status = typeof options === 'string' ? options : options?.status;
  const search = typeof options === 'string' ? searchParam : options?.search;

  const query = useQuery({
    queryKey: [...ORDERS_QUERY_KEY, status, search],
    queryFn: () => ordersApi.getAll(status, search),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: Order['order_status'] }) =>
      ordersApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => ordersApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return {
    ...query,
    orders: query.data || [],
    updateStatusMutation,
    deleteMutation,
    updateStatus: updateStatusMutation.mutateAsync,
    isUpdating: updateStatusMutation.isPending,
    deleteOrder: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
