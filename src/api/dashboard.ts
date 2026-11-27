import { apiClient } from './client';

export interface DashboardStats {
  kpis: {
    total_revenue: number;
    total_orders: number;
    pending_orders: number;
    books_count: number;
    droplet_count: number;
    articles_count: number;
    courses_count: number;
    unread_enquiries: number;
  };
  recent_orders: any[];
  recent_enquiries: any[];
}

export const dashboardApi = {
  getStats: () => {
    return apiClient<DashboardStats>('/admin/dashboard');
  },
};
