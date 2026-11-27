import React from 'react';
import {
  BookOpen,
  DollarSign,
  Clock,
  ArrowUpRight,
  Sparkles,
  TrendingUp,
  RefreshCw,
  ShoppingBag,
  Mail,
  Loader2
} from 'lucide-react';
import { useDashboard } from '../hooks/useDashboard';

export const Dashboard: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  const { data, isLoading, isFetching, refetch } = useDashboard();

  const kpis: any = data?.kpis || {
    total_revenue: 0,
    paid_revenue: 0,
    total_orders: 0,
    pending_orders: 0,
    books_count: 0,
    droplet_count: 0,
    courses_count: 0,
    pending_enquiries: 0,
  };

  const recentOrders = data?.recent_orders || [];
  const recentEnquiries = data?.recent_enquiries || [];

  return (
    <div className="p-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-slate-800 p-6 rounded-2xl text-white shadow-xl">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#00A859]/20 text-[#00A859] border border-[#00A859]/30">
            Mazhathulli Cultural & Store Admin
          </span>
          <h1 className="text-2xl font-bold mt-2 font-serif tracking-wide">
            Welcome back, Editorial Desk.
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Real-time live overview powered by TanStack Query & Laravel 11.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate('books')}
            className="px-4 py-2 bg-[#00A859] hover:bg-[#008a47] text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-md shadow-[#00A859]/20"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Add New Book
          </button>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="px-4 py-2 bg-slate-700/60 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            {isFetching ? 'Syncing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Sales</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-[#00A859]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            {isLoading ? (
              <div className="h-8 bg-slate-100 animate-pulse rounded w-28 my-1" />
            ) : (
              <p className="text-2xl font-bold text-slate-900">₹{Number(kpis.paid_revenue || kpis.total_revenue || 0).toLocaleString()}</p>
            )}
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Real-time DB synced</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Orders</span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            {isLoading ? (
              <div className="h-8 bg-slate-100 animate-pulse rounded w-20 my-1" />
            ) : (
              <p className="text-2xl font-bold text-slate-900">{kpis.pending_orders} Orders</p>
            )}
            <p className="text-[11px] text-slate-500 mt-1">Total {kpis.total_orders} lifetime orders</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Catalogue Books</span>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            {isLoading ? (
              <div className="h-8 bg-slate-100 animate-pulse rounded w-20 my-1" />
            ) : (
              <p className="text-2xl font-bold text-slate-900">{kpis.books_count} Titles</p>
            )}
            <p className="text-[11px] text-slate-500 mt-1">Malayalam & English editions</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Droplet Items</span>
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            {isLoading ? (
              <div className="h-8 bg-slate-100 animate-pulse rounded w-20 my-1" />
            ) : (
              <p className="text-2xl font-bold text-slate-900">{kpis.droplet_count} Products</p>
            )}
            <p className="text-[11px] text-slate-500 mt-1">Artisan crafts & indie supplies</p>
          </div>
        </div>
      </div>

      {/* Recent Orders & Recent Enquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Customer Orders</h2>
              <p className="text-xs text-slate-500">Live order inquiries placed through the website</p>
            </div>
            <button
              onClick={() => onNavigate('orders')}
              className="text-xs font-semibold text-[#00A859] hover:underline flex items-center gap-1"
            >
              View all orders <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="py-12 flex items-center justify-center text-slate-400 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading orders...
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No orders found in the database yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-y border-slate-100">
                  <tr>
                    <th className="py-2.5 px-3">Order ID</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {recentOrders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-3 font-mono font-bold text-[#00A859]">{order.order_number}</td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-800">{order.customer_name}</p>
                        <p className="text-[10px] text-slate-400">{order.city || 'Kerala'}</p>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-900">₹{order.total_amount}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          order.order_status === 'new'
                            ? 'bg-amber-100 text-amber-800'
                            : order.order_status === 'processing'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {order.order_status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-500 text-[11px]">{order.created_at?.split('T')[0] || order.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Recent Inquiries */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Recent Enquiries</h2>
                <p className="text-xs text-slate-500">Contact form & course inquiries</p>
              </div>
              <button
                onClick={() => onNavigate('enquiries')}
                className="text-xs font-semibold text-[#00A859] hover:underline"
              >
                View all
              </button>
            </div>

            {isLoading ? (
              <div className="py-8 flex items-center justify-center text-slate-400 gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Loading...
              </div>
            ) : recentEnquiries.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                No recent enquiries found.
              </div>
            ) : (
              <div className="space-y-3">
                {recentEnquiries.slice(0, 4).map((enq: any) => (
                  <div key={enq.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-900">{enq.name}</p>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                        enq.status === 'unread' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {enq.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-1">{enq.subject || enq.message}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{enq.email || enq.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('books')}
            className="w-full mt-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Manage Entire Books Inventory
          </button>
        </div>
      </div>
    </div>
  );
};
