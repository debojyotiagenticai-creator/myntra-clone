import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0, totalDiscount: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!user) {
      setCart({ items: [], totalItems: 0, totalPrice: 0, totalDiscount: 0 });
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.get('/cart');
      if (data.success) setCart(data.data.cart);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCart(); }, [user]);

  const addToCart = async (item) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return false;
    }
    try {
      const { data } = await api.post('/cart', item);
      if (data.success) {
        setCart(data.data.cart);
        toast.success('Added to bag!');
        return true;
      }
    } catch (err) {
      toast.error('Failed to add item');
    }
    return false;
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      if (data.success) setCart(data.data.cart);
    } catch (err) {
      toast.error('Failed to update quantity');
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      if (data.success) {
        setCart(data.data.cart);
        toast.success('Item removed from bag');
      }
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      const { data } = await api.delete('/cart');
      if (data.success) setCart(data.data.cart);
    } catch (err) {
      console.error('Failed to clear cart:', err);
    }
  };

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, updateQuantity, removeFromCart, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
