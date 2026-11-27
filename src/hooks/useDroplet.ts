import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dropletApi } from '../api/droplet';
import { DropletProduct } from '../types';

export const DROPLET_QUERY_KEY = ['droplet-products'];

export function useDroplet(options?: { category?: string; search?: string } | string, searchParam?: string) {
  const queryClient = useQueryClient();

  const category = typeof options === 'string' ? options : options?.category;
  const search = typeof options === 'string' ? searchParam : options?.search;

  const query = useQuery({
    queryKey: [...DROPLET_QUERY_KEY, category, search],
    queryFn: () => dropletApi.getAll(category, search),
  });

  const saveMutation = useMutation({
    mutationFn: (product: Partial<DropletProduct>) => {
      if (product.id) {
        return dropletApi.update(product.id, product);
      }
      return dropletApi.create(product);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DROPLET_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string | number) => dropletApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DROPLET_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return {
    ...query,
    products: query.data || [],
    saveMutation,
    deleteMutation,
    saveProduct: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    deleteProduct: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
