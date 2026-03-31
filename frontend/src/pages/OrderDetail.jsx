import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, MapPin, CreditCard, CheckCircle, Clock, Truck, XCircle } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const statusSteps = ['placed', 'confirmed', 'shipped', 'out_for_delivery', 'delivered'];
const statusIcons = { placed: Clock, confirmed: CheckCircle, shipped: Package, out_for_delivery: Truck, delivered: CheckCircle };

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(({ data }) => { if (data.success) setOrder(data.data.order); })
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const { data } = await api.put(`/orders/${id}/cancel`, { reason: 'Changed my mind' });
      if (data.success) {
        setOrder(data.data.order);
        toast.success('Order cancelled');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    }
  };

  if (loading) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!order) return <div className="text-center py-20 text-lg font-bold">Order not found</div>;

  const currentStepIndex = statusSteps.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';
  const isReturned = order.orderStatus === 'returned';

  return (
    <div className="max-w-[900px] mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-myntra-dark">Order #{order.orderNumber}</h1>
          <p className="text-sm text-myntra-text-light">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        {['placed', 'confirmed'].includes(order.orderStatus) && (
          <button onClick={handleCancel} className="text-sm text-red-500 font-bold hover:underline flex items-center gap-1">
            <XCircle className="w-4 h-4" /> Cancel Order
          </button>
        )}
      </div>

      {/* Status Tracker */}
      {!isCancelled && !isReturned && (
        <div className="bg-white border border-myntra-border rounded-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            {statusSteps.map((step, i) => {
              const Icon = statusIcons[step];
              const isActive = i <= currentStepIndex;
              return (
                <div key={step} className="flex flex-col items-center flex-1">
                  <div className="flex items-center w-full">
                    {i > 0 && <div className={`flex-1 h-[2px] ${i <= currentStepIndex ? 'bg-green-500' : 'bg-gray-200'}`} />}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    {i < statusSteps.length - 1 && <div className={`flex-1 h-[2px] ${i < currentStepIndex ? 'bg-green-500' : 'bg-gray-200'}`} />}
                  </div>
                  <span className={`text-[10px] font-bold mt-2 capitalize ${isActive ? 'text-green-600' : 'text-gray-400'}`}>
                    {step.replace(/_/g, ' ')}
                  </span>
                </div>
              );
            })}
          </div>
          {order.estimatedDelivery && order.orderStatus !== 'delivered' && (
            <p className="text-sm text-myntra-gray text-center mt-4">
              Estimated delivery by <strong>{new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</strong>
            </p>
          )}
        </div>
      )}

      {isCancelled && (
        <div className="bg-red-50 border border-red-200 rounded-sm p-4 mb-6 text-center">
          <XCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-red-700">This order has been cancelled</p>
          {order.paymentStatus === 'refunded' && <p className="text-xs text-red-600 mt-1">Refund has been initiated</p>}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Items */}
          <div className="bg-white border border-myntra-border rounded-sm">
            <h3 className="text-xs font-bold text-myntra-gray uppercase tracking-wider px-4 py-3 border-b border-myntra-border">
              Items ({order.items.length})
            </h3>
            <div className="divide-y divide-gray-100">
              {order.items.map((item, i) => (
                <div key={i} className="flex gap-4 p-4">
                  <img src={item.image || 'https://via.placeholder.com/80x100'} alt="" className="w-[70px] h-[90px] object-cover rounded-sm" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-myntra-dark">{item.brand}</p>
                    <p className="text-sm text-myntra-gray">{item.name}</p>
                    <p className="text-xs text-myntra-text-light mt-1">Size: {item.size} | Qty: {item.quantity}</p>
                    <p className="text-sm font-bold text-myntra-dark mt-1">₹{item.price * item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Delivery Address */}
          <div className="bg-white border border-myntra-border rounded-sm p-4">
            <h3 className="text-xs font-bold text-myntra-gray uppercase mb-2 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> Delivery Address
            </h3>
            <p className="text-sm font-bold text-myntra-dark">{order.shippingAddress.name}</p>
            <p className="text-sm text-myntra-gray">{order.shippingAddress.street}</p>
            <p className="text-sm text-myntra-gray">{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
            <p className="text-sm text-myntra-gray">Phone: {order.shippingAddress.phone}</p>
          </div>

          {/* Payment */}
          <div className="bg-white border border-myntra-border rounded-sm p-4">
            <h3 className="text-xs font-bold text-myntra-gray uppercase mb-2 flex items-center gap-1">
              <CreditCard className="w-3 h-3" /> Payment
            </h3>
            <p className="text-sm text-myntra-dark capitalize">{order.paymentMethod}</p>
            <p className={`text-xs font-bold mt-1 ${order.paymentStatus === 'paid' ? 'text-green-600' : order.paymentStatus === 'refunded' ? 'text-orange-600' : 'text-yellow-600'}`}>
              {order.paymentStatus.toUpperCase()}
            </p>
          </div>

          {/* Price */}
          <div className="bg-white border border-myntra-border rounded-sm p-4">
            <h3 className="text-xs font-bold text-myntra-gray uppercase mb-3">Price Details</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-sm"><span>Discount</span><span className="text-green-600">-₹{order.discount}</span></div>}
              <div className="flex justify-between text-sm"><span>Shipping</span><span>{order.shippingCharge === 0 ? 'FREE' : `₹${order.shippingCharge}`}</span></div>
              <hr className="border-myntra-border" />
              <div className="flex justify-between font-bold"><span>Total</span><span>₹{order.totalAmount}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
