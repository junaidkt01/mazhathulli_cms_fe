import { apiClient } from './client';

export interface AwardWinner {
  id?: number;
  award_edition_id?: number;
  category: string;
  book_title?: string;
  author_name: string;
  citation?: string;
  cash_prize?: number;
  photo?: string;
}

export interface AwardYearItem {
  id: number;
  year: number | string;
  theme: string;
  ceremony_date: string;
  venue: string;
  description: string;
  cover_image: string;
  status?: string;
  winners?: AwardWinner[];
  gallery?: any[];
}

export type AwardEdition = AwardYearItem;

export const awardsApi = {
  getAll: () => {
    return apiClient<AwardYearItem[]>('/admin/awards');
  },

  create: (award: Partial<AwardYearItem>) => {
    return apiClient<AwardYearItem>('/admin/awards', {
      method: 'POST',
      body: JSON.stringify(award),
    });
  },

  update: (id: number, award: Partial<AwardYearItem>) => {
    return apiClient<AwardYearItem>(`/admin/awards/${id}`, {
      method: 'PUT',
      body: JSON.stringify(award),
    });
  },

  delete: (id: number) => {
    return apiClient<{ status: string; message: string }>(`/admin/awards/${id}`, {
      method: 'DELETE',
    });
  },
};
