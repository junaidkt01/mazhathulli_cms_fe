import { apiClient } from './client';
import { DropletProduct } from '../types';

export const dropletApi = {
  getAll: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (search) params.append('search', search);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiClient<DropletProduct[]>(`/admin/droplet-products${qs}`);
  },

  getById: (id: string | number) => {
    return apiClient<DropletProduct>(`/admin/droplet-products/${id}`);
  },

  create: (product: Partial<DropletProduct>) => {
    return apiClient<DropletProduct>('/admin/droplet-products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  update: (id: string | number, product: Partial<DropletProduct>) => {
    return apiClient<DropletProduct>(`/admin/droplet-products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
  },

  delete: (id: string | number) => {
    return apiClient<{ status: string; message: string }>(`/admin/droplet-products/${id}`, {
      method: 'DELETE',
    });
  },
};
