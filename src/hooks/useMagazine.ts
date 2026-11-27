import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { magazineApi } from '../api/magazine';
import { Article } from '../types';

export const MAGAZINE_QUERY_KEY = ['articles'];

export function useMagazine(category?: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: [...MAGAZINE_QUERY_KEY, category],
    queryFn: () => magazineApi.getAll(category),
  });

  const saveMutation = useMutation({
    mutationFn: (article: Partial<Article>) => {
      if (article.id) {
        return magazineApi.update(article.id, article);
      }
      return magazineApi.create(article);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MAGAZINE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string | number) => magazineApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MAGAZINE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return {
    ...query,
    articles: query.data || [],
    saveMutation,
    deleteMutation,
    saveArticle: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    deleteArticle: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
