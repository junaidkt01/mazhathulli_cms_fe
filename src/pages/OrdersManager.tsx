import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  Phone,
  MapPin,
  Eye,
  CheckCircle2,
  Truck,
  XCircle,
  RefreshCw,
  Loader2,
  Trash2
} from 'lucide-react';
import { useOrders } from '../hooks/useOrders';
import { Order } from '../types';

export const OrdersManager: React.FC = () => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  const {
    orders,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    updateStatusMutation,
    deleteMutation
  } = useOrders({
    status: filter,
    search: search
  });

  const handleStatusChange = async (id: number, status: Order['order_status']) => {
    await updateStatusMutation.mutateAsync({ id, status });
    if (selectedOrder && selectedOrder.id === id) {
      setSelectedOrder({ ...selectedOrder, order_status: status });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to permanently delete this order record?')) {
      try {
        await deleteMutation.mutateAsync(id);
        if (selectedOrder?.id === id) {
          setSelectedOrder(null);
        }
      } catch (err: any) {
        alert(err.message || 'Failed to delete order');
      }
    }
  };

  return (
    <div className="p-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Orders & Sales</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time management of books and curated gifts orders placed by readers.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 shadow-sm transition disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          {isFetching ? 'Syncing...' : 'Refresh Orders'}
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by order ID, name, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00A859]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['all', 'new', 'processing', 'shipped', 'delivered', 'cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition ${
                filter === tab
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex items-center justify-center text-slate-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#00A859]" />
            <span>Loading customer orders...</span>
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-rose-500 text-xs">
            Failed to load orders: {(error as Error)?.message || 'Internal error'}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Order Number</th>
                <th className="py-3 px-4">Customer Details</th>
                <th className="py-3 px-4">Items Summary</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No orders found matching your search.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-[#00A859] block">{order.order_number}</span>
                      <span className="text-[10px] text-slate-400">{order.created_at?.split('T')[0] || order.created_at}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{order.customer_name}</p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {order.customer_phone}
                      </p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {order.city || 'Kerala'}, {order.pincode}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-700 font-medium">
                        {order.items?.length || 1} Item(s)
                      </span>
                      <p className="text-[10px] text-slate-400 truncate max-w-xs">
                        {order.items?.map((i) => i.title).join(', ')}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 text-sm">₹{order.total_amount}</p>
                      <span className={`text-[10px] font-semibold ${order.payment_status === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {order.payment_status?.toUpperCase() || 'PENDING'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={order.order_status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as Order['order_status'])}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-[#00A859]"
                      >
                        <option value="new">New</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#00A859] hover:text-white text-slate-700 text-xs font-semibold transition"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => handleDelete(order.id)}
                        disabled={deleteMutation.isPending}
                        className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 transition"
                        title="Delete Order"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900">Order #{selectedOrder.order_number}</h3>
                <p className="text-xs text-slate-500">{selectedOrder.created_at}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl">
                <p className="font-bold text-slate-700">Delivery Address:</p>
                <p className="text-slate-900 mt-1 font-semibold">{selectedOrder.customer_name}</p>
                <p className="text-slate-600">{selectedOrder.address}</p>
                <p className="text-slate-600">{selectedOrder.city} - {selectedOrder.pincode}</p>
                <p className="text-slate-600 mt-1">Phone: {selectedOrder.customer_phone}</p>
                {selectedOrder.notes && (
                  <p className="text-amber-800 mt-1.5 italic bg-amber-50 p-2 rounded">
                    Notes: {selectedOrder.notes}
                  </p>
                )}
              </div>

              <div>
                <p className="font-bold text-slate-700 mb-2">Items Ordered:</p>
                <div className="space-y-2 border-t pt-2">
                  {(selectedOrder.items || []).map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-slate-800">{item.title}</p>
                        <p className="text-[10px] text-slate-400">Qty: {item.quantity} × ₹{item.price}</p>
                      </div>
                      <span className="font-bold text-slate-900">₹{item.total}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-3 flex justify-between items-center text-sm font-bold">
                <span>Total Amount:</span>
                <span className="text-base text-[#00A859]">₹{selectedOrder.total_amount}</span>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <a
                href={`https://wa.me/${selectedOrder.customer_phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(selectedOrder.customer_name)},%20regarding%20your%20Mazhathulli%20Order%20${selectedOrder.order_number}...`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2 rounded-xl bg-[#00A859] hover:bg-[#008a47] text-white text-xs font-semibold text-center transition"
              >
                Contact on WhatsApp
              </a>
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
