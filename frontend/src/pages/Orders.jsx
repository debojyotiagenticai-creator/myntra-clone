import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import api from '../utils/api';

const statusColors = {
  placed: 'bg-blue-100 text-blue-800',
  confirmed: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-yellow-100 text-yellow-800',
  out_for_delivery: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  returned: 'bg-gray-100 text-gray-800',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders')
      .then(({ data }) => { if (data.success) setOrders(data.data.orders); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-8">
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse bg-gray-100 h-32 rounded-sm" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[900px] mx-auto px-4 py-6">
      <h1 className="text-lg font-bold text-myntra-dark mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-20 h-20 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-myntra-dark mb-2">No orders yet</h2>
          <p className="text-sm text-myntra-gray mb-6">Start shopping to see your orders here</p>
          <Link to="/products" className="myntra-btn inline-block">START SHOPPING</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="block bg-white border border-myntra-border rounded-sm p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-myntra-text-light">Order #{order.orderNumber}</p>
                  <p className="text-xs text-myntra-text-light">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold uppercase px-2 py-1 rounded-sm ${statusColors[order.orderStatus] || 'bg-gray-100'}`}>
                    {order.orderStatus.replace(/_/g, ' ')}
                  </span>
                  <ChevronRight className="w-4 h-4 text-myntra-text-light" />
                </div>
              </div>
              <div className="flex gap-3">
                {order.items.slice(0, 3).map((item, i) => (
                  <img key={i} src={item.image || 'https://via.placeholder.com/60x80'} alt="" className="w-[50px] h-[65px] object-cover rounded-sm border border-gray-100" />
                ))}
                {order.items.length > 3 && (
                  <div className="w-[50px] h-[65px] bg-myntra-light flex items-center justify-center rounded-sm text-xs font-bold text-myntra-gray">
                    +{order.items.length - 3}
                  </div>
                )}
                <div className="flex-1 flex items-end justify-end">
                  <p className="text-sm font-bold text-myntra-dark">₹{order.totalAmount}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
