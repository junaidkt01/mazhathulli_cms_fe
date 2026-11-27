import { apiClient } from './client';
import { Article } from '../types';

export const magazineApi = {
  getAll: (category?: string) => {
    const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return apiClient<Article[]>(`/admin/articles${qs}`);
  },

  getById: (id: string | number) => {
    return apiClient<Article>(`/admin/articles/${id}`);
  },

  create: (article: Partial<Article>) => {
    return apiClient<Article>('/admin/articles', {
      method: 'POST',
      body: JSON.stringify(article),
    });
  },

  update: (id: string | number, article: Partial<Article>) => {
    return apiClient<Article>(`/admin/articles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(article),
    });
  },

  delete: (id: string | number) => {
    return apiClient<{ status: string; message: string }>(`/admin/articles/${id}`, {
      method: 'DELETE',
    });
  },
};
