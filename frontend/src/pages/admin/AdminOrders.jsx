import { useState, useEffect } from 'react';
import { ShoppingBag, ChevronDown } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const statusColors = {
  placed: 'bg-blue-100 text-blue-800',
  confirmed: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-yellow-100 text-yellow-800',
  out_for_delivery: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const statusOptions = ['placed', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchOrders = () => {
    setLoading(true);
    const url = filter ? `/admin/orders?status=${filter}` : '/admin/orders';
    api.get(url)
      .then(({ data }) => { if (data.success) setOrders(data.data.orders); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const { data } = await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      if (data.success) {
        toast.success(`Order status updated to ${newStatus}`);
        fetchOrders();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-myntra-pink" />
          <h1 className="text-lg font-bold text-myntra-dark">Manage Orders</h1>
        </div>
        <div className="relative">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="appearance-none border border-myntra-border px-4 py-2 pr-8 rounded-sm text-sm bg-white"
          >
            <option value="">All Orders</option>
            {statusOptions.map(s => (
              <option key={s} value={s}>{s.replace(/_/g, ' ').toUpperCase()}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-myntra-gray pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-sm" />)}
        </div>
      ) : orders.length === 0 ? (
        <p className="text-center py-12 text-myntra-gray">No orders found</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order._id} className="bg-white border border-myntra-border rounded-sm p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-myntra-dark">#{order.orderNumber}</p>
                  <p className="text-xs text-myntra-text-light">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')} | {order.items.length} item(s) | ₹{order.totalAmount}
                  </p>
                  <p className="text-xs text-myntra-text-light">User: {order.userId}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold uppercase px-2 py-1 rounded-sm ${statusColors[order.orderStatus] || 'bg-gray-100'}`}>
                    {order.orderStatus.replace(/_/g, ' ')}
                  </span>
                  {!['delivered', 'cancelled', 'returned'].includes(order.orderStatus) && (
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) updateStatus(order._id, e.target.value);
                      }}
                      className="border border-myntra-border px-2 py-1 rounded-sm text-xs bg-white"
                    >
                      <option value="">Update Status</option>
                      {statusOptions
                        .filter(s => s !== order.orderStatus)
                        .map(s => (
                          <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                        ))}
                    </select>
                  )}
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                {order.items.slice(0, 4).map((item, i) => (
                  <img key={i} src={item.image || 'https://via.placeholder.com/40x50'} alt="" className="w-[35px] h-[45px] object-cover rounded-sm border" />
                ))}
                {order.items.length > 4 && (
                  <span className="text-xs text-myntra-gray self-center">+{order.items.length - 4} more</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
