import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, Truck, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const paymentMethods = [
  { value: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
  { value: 'card', label: 'Credit/Debit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
  { value: 'upi', label: 'UPI', icon: '📱', desc: 'Google Pay, PhonePe, Paytm' },
  { value: 'netbanking', label: 'Net Banking', icon: '🏦', desc: 'All major banks' },
  { value: 'wallet', label: 'Wallet', icon: '👛', desc: 'Myntra Credit, Paytm' },
];

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [address, setAddress] = useState({
    name: user?.firstName + ' ' + user?.lastName || '',
    street: '', city: '', state: '', pincode: '', phone: user?.phone || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const shippingCharge = cart.totalPrice >= 799 ? 0 : 99;
  const totalAmount = cart.totalPrice + shippingCharge;

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        items: cart.items.map(item => ({
          productId: item.productId,
          name: item.name,
          brand: item.brand,
          image: item.image,
          price: item.price,
          originalPrice: item.originalPrice,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        })),
        shippingAddress: address,
        paymentMethod,
      });

      if (data.success) {
        setOrderPlaced(true);
        setOrderId(data.data.order._id);
        await clearCart();
        toast.success('Order placed successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-20 text-center">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-myntra-dark mb-2">Order Placed Successfully!</h1>
        <p className="text-myntra-gray mb-6">Thank you for your purchase. Your order has been confirmed.</p>
        <div className="bg-myntra-light rounded-lg p-6 mb-6">
          <p className="text-sm text-myntra-gray">Amount Paid</p>
          <p className="text-3xl font-bold text-myntra-dark">₹{totalAmount}</p>
          <p className="text-sm text-myntra-gray mt-1">Payment: {paymentMethod.toUpperCase()}</p>
        </div>
        <div className="flex gap-3 justify-center">
          <button onClick={() => navigate(`/orders/${orderId}`)} className="myntra-btn">VIEW ORDER</button>
          <button onClick={() => navigate('/products')} className="myntra-btn-outline">CONTINUE SHOPPING</button>
        </div>
      </div>
    );
  }

  if (!cart.items?.length) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-[900px] mx-auto px-4 py-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-0 mb-8">
        {[
          { num: 1, label: 'Address', icon: MapPin },
          { num: 2, label: 'Payment', icon: CreditCard },
          { num: 3, label: 'Confirm', icon: CheckCircle },
        ].map(({ num, label, icon: Icon }, i) => (
          <div key={num} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                step >= num ? 'bg-myntra-pink text-white' : 'bg-gray-200 text-myntra-gray'
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-xs font-bold ${step >= num ? 'text-myntra-pink' : 'text-myntra-gray'}`}>{label}</span>
            </div>
            {i < 2 && <div className={`w-20 h-[2px] mx-2 mb-4 ${step > num ? 'bg-myntra-pink' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="bg-white border border-myntra-border rounded-sm p-6">
              <h2 className="text-base font-bold text-myntra-dark mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-myntra-pink" /> Delivery Address
              </h2>
              <form onSubmit={handleAddressSubmit} className="space-y-4">
                <input value={address.name} onChange={e => setAddress({...address, name: e.target.value})} placeholder="Full Name" className="myntra-input" required />
                <input value={address.phone} onChange={e => setAddress({...address, phone: e.target.value})} placeholder="Phone Number" className="myntra-input" required />
                <textarea value={address.street} onChange={e => setAddress({...address, street: e.target.value})} placeholder="Address (Street, Locality)" className="myntra-input min-h-[80px]" required />
                <div className="grid grid-cols-3 gap-3">
                  <input value={address.city} onChange={e => setAddress({...address, city: e.target.value})} placeholder="City" className="myntra-input" required />
                  <input value={address.state} onChange={e => setAddress({...address, state: e.target.value})} placeholder="State" className="myntra-input" required />
                  <input value={address.pincode} onChange={e => setAddress({...address, pincode: e.target.value})} placeholder="Pincode" className="myntra-input" required />
                </div>
                <button type="submit" className="myntra-btn w-full">CONTINUE TO PAYMENT</button>
              </form>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="bg-white border border-myntra-border rounded-sm p-6">
              <h2 className="text-base font-bold text-myntra-dark mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-myntra-pink" /> Payment Method
              </h2>
              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <label
                    key={method.value}
                    className={`flex items-center gap-4 p-4 border rounded-sm cursor-pointer transition-colors ${
                      paymentMethod === method.value ? 'border-myntra-pink bg-pink-50' : 'border-myntra-border hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method.value}
                      checked={paymentMethod === method.value}
                      onChange={() => setPaymentMethod(method.value)}
                      className="accent-myntra-pink"
                    />
                    <span className="text-2xl">{method.icon}</span>
                    <div>
                      <p className="text-sm font-bold text-myntra-dark">{method.label}</p>
                      <p className="text-xs text-myntra-gray">{method.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(1)} className="myntra-btn-outline flex-1">BACK</button>
                <button onClick={() => setStep(3)} className="myntra-btn flex-1">REVIEW ORDER</button>
              </div>
            </div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <div className="bg-white border border-myntra-border rounded-sm p-6">
              <h2 className="text-base font-bold text-myntra-dark mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-myntra-pink" /> Order Summary
              </h2>

              {/* Delivery Address */}
              <div className="bg-myntra-light p-4 rounded-sm mb-4">
                <p className="text-xs font-bold text-myntra-gray uppercase mb-1">Delivering to</p>
                <p className="text-sm font-bold text-myntra-dark">{address.name}</p>
                <p className="text-sm text-myntra-gray">{address.street}, {address.city}, {address.state} - {address.pincode}</p>
                <p className="text-sm text-myntra-gray">Phone: {address.phone}</p>
              </div>

              {/* Items */}
              <div className="space-y-3 mb-4">
                {cart.items.map((item) => (
                  <div key={item._id} className="flex gap-3 py-2 border-b border-gray-100 last:border-0">
                    <img src={item.image || 'https://via.placeholder.com/60x80'} alt="" className="w-[50px] h-[65px] object-cover rounded-sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-myntra-dark truncate">{item.brand}</p>
                      <p className="text-xs text-myntra-gray truncate">{item.name}</p>
                      <p className="text-xs text-myntra-text-light">Size: {item.size} | Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold">₹{item.price * item.quantity}</p>
                  </div>
                ))}
              </div>

              {/* Payment Info */}
              <div className="bg-myntra-light p-4 rounded-sm mb-4">
                <p className="text-xs font-bold text-myntra-gray uppercase mb-1">Payment</p>
                <p className="text-sm font-bold text-myntra-dark capitalize">{paymentMethods.find(m => m.value === paymentMethod)?.label}</p>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(2)} className="myntra-btn-outline flex-1">BACK</button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="myntra-btn flex-1 disabled:opacity-50"
                >
                  {loading ? 'PLACING ORDER...' : `PAY ₹${totalAmount}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Price Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-myntra-border rounded-sm sticky top-[80px]">
            <h3 className="text-xs font-bold text-myntra-gray uppercase tracking-wider px-4 py-3 border-b border-myntra-border">
              Price Details
            </h3>
            <div className="p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span>Total MRP</span>
                <span>₹{cart.items.reduce((s, i) => s + (i.originalPrice || i.price) * i.quantity, 0)}</span>
              </div>
              {cart.totalDiscount > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Discount</span>
                  <span className="text-green-600">-₹{cart.totalDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span>Delivery</span>
                <span className={shippingCharge === 0 ? 'text-green-600 font-medium' : ''}>
                  {shippingCharge === 0 ? 'FREE' : `₹${shippingCharge}`}
                </span>
              </div>
              <hr className="border-myntra-border" />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 text-green-600 bg-green-50 border border-green-200 p-3 rounded-sm">
            <Truck className="w-4 h-4 flex-shrink-0" />
            <span className="text-xs font-medium">Estimated delivery: 5-7 business days</span>
          </div>
        </div>
      </div>
    </div>
  );
}
