import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, RotateCcw, Shield, Tag } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';

const banners = [
  { title: 'MEGA FASHION SALE', subtitle: '50-80% OFF', desc: 'On Top Brands', bg: 'from-pink-500 to-rose-500', cta: '/products?sort=discount' },
  { title: 'NEW ARRIVALS', subtitle: 'Fresh Styles', desc: 'Just Dropped', bg: 'from-purple-500 to-indigo-500', cta: '/products?sort=newest' },
  { title: 'BRAND DAY', subtitle: 'Extra 30% OFF', desc: 'Premium Collection', bg: 'from-amber-500 to-orange-500', cta: '/products?featured=true' },
];

const categoryCards = [
  { name: 'Men', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop', path: '/products?gender=men' },
  { name: 'Women', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=400&fit=crop', path: '/products?gender=women' },
  { name: 'Kids', image: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=300&h=400&fit=crop', path: '/products?gender=kids' },
  { name: 'Footwear', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=400&fit=crop', path: '/products?search=shoes' },
  { name: 'Accessories', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=300&h=400&fit=crop', path: '/products?search=watches' },
  { name: 'Bags', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=300&h=400&fit=crop', path: '/products?search=bags' },
];

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [currentBanner, setCurrentBanner] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products?featured=true&limit=8')
      .then(({ data }) => {
        if (data.success) setFeaturedProducts(data.data.products);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden">
        <div className={`bg-gradient-to-r ${banners[currentBanner].bg} py-16 md:py-24 px-4 transition-all duration-700`}>
          <div className="max-w-[1280px] mx-auto text-center text-white">
            <p className="text-sm md:text-base font-semibold tracking-widest uppercase mb-2 opacity-90">{banners[currentBanner].desc}</p>
            <h1 className="text-4xl md:text-7xl font-extrabold mb-3">{banners[currentBanner].title}</h1>
            <p className="text-2xl md:text-4xl font-bold mb-8">{banners[currentBanner].subtitle}</p>
            <Link to={banners[currentBanner].cta} className="inline-flex items-center gap-2 bg-white text-myntra-dark font-bold py-3 px-8 rounded-sm hover:shadow-lg transition-shadow">
              EXPLORE NOW <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
        <div className="flex justify-center gap-2 py-3 bg-white">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentBanner(i)}
              className={`w-2 h-2 rounded-full transition-colors ${i === currentBanner ? 'bg-myntra-pink' : 'bg-myntra-border'}`}
            />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-[1280px] mx-auto px-4 py-10">
        <h2 className="text-xl font-extrabold text-myntra-dark mb-6 uppercase tracking-wider">Shop by Category</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {categoryCards.map((cat) => (
            <Link key={cat.name} to={cat.path} className="group">
              <div className="relative overflow-hidden rounded-full aspect-square bg-gray-100 mb-2">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <p className="text-center text-sm font-bold text-myntra-dark">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Deal Strip */}
      <section className="bg-yellow-50 py-8 border-y border-yellow-200">
        <div className="max-w-[1280px] mx-auto px-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Tag className="w-6 h-6 text-myntra-orange" />
            <h2 className="text-xl font-extrabold text-myntra-dark uppercase tracking-wider">Deals of the Day</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-3xl font-extrabold text-myntra-pink">50-80%</p>
              <p className="text-sm text-myntra-gray font-medium">Off on Top Brands</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-3xl font-extrabold text-myntra-pink">₹299</p>
              <p className="text-sm text-myntra-gray font-medium">Starting Range</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-3xl font-extrabold text-myntra-pink">BUY 2</p>
              <p className="text-sm text-myntra-gray font-medium">Get 1 Free</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-3xl font-extrabold text-myntra-pink">FREE</p>
              <p className="text-sm text-myntra-gray font-medium">Shipping ₹799+</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-[1280px] mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-extrabold text-myntra-dark uppercase tracking-wider">Trending Now</h2>
          <Link to="/products" className="text-myntra-pink text-sm font-bold hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 aspect-[3/4] rounded-sm" />
                <div className="mt-3 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Features Strip */}
      <section className="bg-myntra-light py-8">
        <div className="max-w-[1280px] mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="flex flex-col items-center gap-2">
              <Truck className="w-8 h-8 text-myntra-pink" />
              <p className="text-sm font-bold text-myntra-dark">Free Delivery</p>
              <p className="text-xs text-myntra-gray">On orders above ₹799</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <RotateCcw className="w-8 h-8 text-myntra-pink" />
              <p className="text-sm font-bold text-myntra-dark">Easy Returns</p>
              <p className="text-xs text-myntra-gray">30-day return policy</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Shield className="w-8 h-8 text-myntra-pink" />
              <p className="text-sm font-bold text-myntra-dark">100% Original</p>
              <p className="text-xs text-myntra-gray">Certified authentic products</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Tag className="w-8 h-8 text-myntra-pink" />
              <p className="text-sm font-bold text-myntra-dark">Best Prices</p>
              <p className="text-xs text-myntra-gray">Best price guaranteed</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
