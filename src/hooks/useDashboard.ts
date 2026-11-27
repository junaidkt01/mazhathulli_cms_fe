import { useQuery } from '@tanstack/react-query';
import { dashboardApi, DashboardStats } from '../api/dashboard';

export const DASHBOARD_QUERY_KEY = ['dashboard'];

export function useDashboard() {
  const query = useQuery({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: () => dashboardApi.getStats(),
    refetchInterval: 30000, // automatic background refresh every 30 seconds
  });

  return {
    ...query,
    stats: query.data,
    kpis: query.data?.kpis || {
      total_revenue: 0,
      total_orders: 0,
      pending_orders: 0,
      books_count: 0,
      droplet_count: 0,
      articles_count: 0,
      courses_count: 0,
      unread_enquiries: 0,
    },
    recentOrders: query.data?.recent_orders || [],
    recentEnquiries: query.data?.recent_enquiries || [],
  };
}
