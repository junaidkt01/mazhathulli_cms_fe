import { apiClient } from './client';
import { Order } from '../types';

export const ordersApi = {
  getAll: (status?: string, search?: string) => {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.append('status', status);
    if (search) params.append('search', search);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiClient<Order[]>(`/admin/orders${qs}`);
  },

  getById: (id: number) => {
    return apiClient<Order>(`/admin/orders/${id}`);
  },

  updateStatus: (id: number, status: Order['order_status']) => {
    return apiClient<Order>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ order_status: status }),
    });
  },

  delete: (id: number) => {
    return apiClient<{ status: string; message: string }>(`/admin/orders/${id}`, {
      method: 'DELETE',
    });
  },
};
