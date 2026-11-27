import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { booksApi } from '../api/books';
import { Book } from '../types';

export const BOOKS_QUERY_KEY = ['books'];

export function useBooks(options?: { category?: string; search?: string } | string, searchParam?: string) {
  const queryClient = useQueryClient();

  const category = typeof options === 'string' ? options : options?.category;
  const search = typeof options === 'string' ? searchParam : options?.search;

  const query = useQuery({
    queryKey: [...BOOKS_QUERY_KEY, category, search],
    queryFn: () => booksApi.getAll(category, search),
  });

  const saveMutation = useMutation({
    mutationFn: (book: Partial<Book>) => {
      if (book.id) {
        return booksApi.update(book.id, book);
      }
      return booksApi.create(book);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string | number) => booksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: (id: string | number) => booksApi.toggleFeatured(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKS_QUERY_KEY });
    },
  });

  const toggleBestsellerMutation = useMutation({
    mutationFn: (id: string | number) => booksApi.toggleBestseller(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOOKS_QUERY_KEY });
    },
  });

  return {
    ...query,
    books: query.data || [],
    saveMutation,
    deleteMutation,
    toggleFeaturedMutation,
    toggleBestsellerMutation,
    saveBook: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    deleteBook: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    toggleFeatured: toggleFeaturedMutation.mutateAsync,
    toggleBestseller: toggleBestsellerMutation.mutateAsync,
  };
}
