import { apiClient } from './client';
import { Enquiry } from '../types';

export const enquiriesApi = {
  getAll: () => {
    return apiClient<Enquiry[]>('/admin/enquiries');
  },

  updateStatus: (id: number, status: Enquiry['status']) => {
    return apiClient<Enquiry>(`/admin/enquiries/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  delete: (id: number) => {
    return apiClient<{ status: string; message: string }>(`/admin/enquiries/${id}`, {
      method: 'DELETE',
    });
  },
};
