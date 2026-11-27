import { apiClient } from './client';
import { Book } from '../types';

export const booksApi = {
  getAll: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (search) params.append('search', search);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiClient<Book[]>(`/admin/books${qs}`);
  },

  getById: (id: string | number) => {
    return apiClient<Book>(`/admin/books/${id}`);
  },

  create: (book: Partial<Book>) => {
    return apiClient<Book>('/admin/books', {
      method: 'POST',
      body: JSON.stringify(book),
    });
  },

  update: (id: string | number, book: Partial<Book>) => {
    return apiClient<Book>(`/admin/books/${id}`, {
      method: 'PUT',
      body: JSON.stringify(book),
    });
  },

  delete: (id: string | number) => {
    return apiClient<{ status: string; message: string }>(`/admin/books/${id}`, {
      method: 'DELETE',
    });
  },

  toggleBestseller: (id: string | number) => {
    return apiClient<Book>(`/admin/books/${id}/toggle-bestseller`, {
      method: 'PATCH',
    });
  },

  toggleFeatured: (id: string | number) => {
    return apiClient<Book>(`/admin/books/${id}/toggle-featured`, {
      method: 'PATCH',
    });
  },
};
