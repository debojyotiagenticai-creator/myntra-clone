import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, X, Tag, Truck, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-20 h-20 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-myntra-dark mb-2">Your bag is empty</h2>
        <p className="text-sm text-myntra-gray mb-6">Looks like you haven't added anything to your bag yet</p>
        <Link to="/products" className="myntra-btn inline-block">CONTINUE SHOPPING</Link>
      </div>
    );
  }

  const totalMRP = cart.items.reduce((sum, item) => sum + (item.originalPrice || item.price) * item.quantity, 0);
  const totalDiscount = cart.totalDiscount;
  const shippingCharge = cart.totalPrice >= 799 ? 0 : 99;
  const totalAmount = cart.totalPrice + shippingCharge;

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      <h1 className="text-lg font-bold text-myntra-dark mb-1">
        MY BAG <span className="text-sm font-normal text-myntra-gray">({cart.totalItems} item{cart.totalItems > 1 ? 's' : ''})</span>
      </h1>

      <div className="flex flex-col lg:flex-row gap-6 mt-4">
        {/* Cart Items */}
        <div className="flex-1 space-y-4">
          {/* Free Delivery Banner */}
          {cart.totalPrice >= 799 && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 px-4 py-2 rounded-sm">
              <Truck className="w-4 h-4 text-green-600" />
              <span className="text-sm text-green-700 font-medium">Yay! You get FREE delivery on this order</span>
            </div>
          )}

          {cart.items.map((item) => (
            <div key={item._id} className="bg-white border border-myntra-border rounded-sm p-4">
              <div className="flex gap-4">
                <div className="w-[100px] h-[130px] bg-gray-100 rounded-sm overflow-hidden flex-shrink-0">
                  <img
                    src={item.image || 'https://via.placeholder.com/100x130?text=Item'}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-myntra-dark">{item.brand}</h3>
                      <p className="text-sm text-myntra-gray truncate">{item.name}</p>
                      <p className="text-xs text-myntra-text-light mt-1">Size: {item.size}{item.color ? ` | Color: ${item.color}` : ''}</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="text-myntra-text-light hover:text-myntra-pink transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4 mt-3">
                    {/* Quantity */}
                    <div className="flex items-center border border-myntra-border rounded-sm">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="px-2 py-1 text-myntra-gray hover:text-myntra-dark disabled:opacity-30"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 py-1 text-sm font-bold border-x border-myntra-border">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        disabled={item.quantity >= 10}
                        className="px-2 py-1 text-myntra-gray hover:text-myntra-dark disabled:opacity-30"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-myntra-dark">₹{item.price * item.quantity}</span>
                      {item.originalPrice > item.price && (
                        <span className="text-xs text-myntra-text-light line-through">₹{item.originalPrice * item.quantity}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Price Summary */}
        <div className="lg:w-[350px]">
          <div className="bg-white border border-myntra-border rounded-sm sticky top-[80px]">
            <h3 className="text-xs font-bold text-myntra-gray uppercase tracking-wider px-4 py-3 border-b border-myntra-border">
              Price Details ({cart.totalItems} Item{cart.totalItems > 1 ? 's' : ''})
            </h3>
            <div className="p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-myntra-dark">Total MRP</span>
                <span>₹{totalMRP}</span>
              </div>
              {totalDiscount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-myntra-dark">Discount on MRP</span>
                  <span className="text-green-600">-₹{totalDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-myntra-dark">Delivery Fee</span>
                {shippingCharge === 0 ? (
                  <span className="text-green-600 font-medium">FREE</span>
                ) : (
                  <span>₹{shippingCharge}</span>
                )}
              </div>
              <hr className="border-myntra-border" />
              <div className="flex justify-between text-base font-bold">
                <span>Total Amount</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>
            <div className="p-4 border-t border-myntra-border">
              <button
                onClick={() => navigate('/checkout')}
                className="myntra-btn w-full"
              >
                PLACE ORDER
              </button>
            </div>
          </div>

          {/* Coupon */}
          <div className="mt-4 bg-white border border-myntra-border rounded-sm p-4">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-myntra-dark" />
              <span className="text-sm font-bold text-myntra-dark">Apply Coupon</span>
            </div>
            <div className="flex gap-2 mt-3">
              <input
                type="text"
                placeholder="Enter coupon code"
                className="myntra-input flex-1 text-xs"
              />
              <button className="text-myntra-pink text-sm font-bold hover:underline px-2">APPLY</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
