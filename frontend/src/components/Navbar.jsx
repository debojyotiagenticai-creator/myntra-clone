import { Link, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, User, ChevronDown, LogOut, Package, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useState, useRef, useEffect } from 'react';

const categories = [
  { name: 'Men', path: '/products?gender=men', subcats: ['T-Shirts', 'Shirts', 'Jeans', 'Shoes'] },
  { name: 'Women', path: '/products?gender=women', subcats: ['Dresses', 'Kurtas', 'Jeans', 'Shoes'] },
  { name: 'Kids', path: '/products?gender=kids', subcats: ['T-Shirts', 'Dresses', 'Shoes'] },
  { name: 'Home & Living', path: '/products', subcats: ['Bags', 'Watches'] },
  { name: 'Beauty', path: '/products', subcats: [] },
];

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-[1280px] mx-auto px-4">
        <div className="flex items-center h-[60px] gap-6">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <div className="flex flex-col items-center">
              <span className="text-xl font-extrabold text-myntra-pink tracking-tight leading-none">MYNTRA</span>
              <span className="text-[8px] font-bold text-myntra-dark tracking-[0.3em] leading-none mt-[2px]">FASHION</span>
            </div>
          </Link>

          {/* Category Nav */}
          <nav className="hidden lg:flex items-center gap-0 h-full">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="relative h-full flex items-center"
                onMouseEnter={() => setActiveCategory(cat.name)}
                onMouseLeave={() => setActiveCategory(null)}
              >
                <Link
                  to={cat.path}
                  className="px-3 h-full flex items-center text-sm font-bold uppercase tracking-wide text-myntra-dark hover:border-b-[3px] hover:border-myntra-pink transition-all"
                >
                  {cat.name}
                </Link>
                {activeCategory === cat.name && cat.subcats.length > 0 && (
                  <div className="absolute top-full left-0 bg-white shadow-lg border border-gray-100 py-3 px-4 min-w-[180px] z-50">
                    {cat.subcats.map((sub) => (
                      <Link
                        key={sub}
                        to={`/products?search=${encodeURIComponent(sub)}`}
                        className="block py-2 text-sm text-myntra-gray hover:text-myntra-pink font-medium"
                        onClick={() => setActiveCategory(null)}
                      >
                        {sub}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-[550px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-myntra-text-light" />
              <input
                type="text"
                placeholder="Search for products, brands and more"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-[9px] bg-myntra-light rounded-sm text-sm focus:outline-none focus:bg-white focus:ring-1 focus:ring-myntra-border"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-5">
            {/* Profile */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex flex-col items-center gap-[2px] text-myntra-dark hover:text-myntra-pink transition-colors"
              >
                <User className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase">Profile</span>
              </button>

              {showProfile && (
                <div className="absolute right-0 top-full mt-1 bg-white shadow-lg border border-gray-100 py-2 w-[230px] z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="font-semibold text-sm">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-myntra-text-light">{user.email}</p>
                      </div>
                      <Link to="/profile" onClick={() => setShowProfile(false)} className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-myntra-light">
                        <User className="w-4 h-4" /> My Profile
                      </Link>
                      <Link to="/orders" onClick={() => setShowProfile(false)} className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-myntra-light">
                        <Package className="w-4 h-4" /> My Orders
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" onClick={() => setShowProfile(false)} className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-myntra-light text-myntra-pink">
                          <Shield className="w-4 h-4" /> Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={() => { logout(); setShowProfile(false); navigate('/'); }}
                        className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-myntra-light w-full text-left border-t border-gray-100 mt-1"
                      >
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="px-4 py-3">
                        <p className="text-sm font-semibold mb-1">Welcome</p>
                        <p className="text-xs text-myntra-text-light">To access account and manage orders</p>
                        <Link
                          to="/login"
                          onClick={() => setShowProfile(false)}
                          className="block mt-3 text-center border-2 border-myntra-pink text-myntra-pink text-sm font-bold py-2 rounded-sm hover:bg-myntra-pink hover:text-white transition-colors"
                        >
                          LOGIN / SIGNUP
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist */}
            <Link to="/products" className="flex flex-col items-center gap-[2px] text-myntra-dark hover:text-myntra-pink transition-colors">
              <Heart className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase">Wishlist</span>
            </Link>

            {/* Bag */}
            <Link to="/cart" className="flex flex-col items-center gap-[2px] text-myntra-dark hover:text-myntra-pink transition-colors relative">
              <ShoppingBag className="w-5 h-5" />
              {cart.totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-myntra-pink text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cart.totalItems}
                </span>
              )}
              <span className="text-[10px] font-bold uppercase">Bag</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
