import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';

export default function ProductCard({ product }) {
  const { name, brand, price, originalPrice, discount, images, ratings, slug } = product;

  return (
    <Link to={`/product/${product._id}`} className="product-card group block">
      <div className="relative overflow-hidden aspect-[3/4] bg-gray-100">
        <img
          src={images?.[0] || 'https://via.placeholder.com/300x400?text=Product'}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 discount-badge">
            {discount}% OFF
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="text-sm font-bold text-myntra-dark truncate">{brand}</h3>
        <p className="text-sm text-myntra-gray truncate mt-[2px]">{name}</p>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-sm font-bold text-myntra-dark">₹{price}</span>
          {originalPrice && originalPrice > price && (
            <>
              <span className="text-xs text-myntra-text-light line-through">₹{originalPrice}</span>
              <span className="text-xs text-myntra-orange font-bold">({discount}% OFF)</span>
            </>
          )}
        </div>
        {ratings?.count > 0 && (
          <div className="flex items-center gap-1 mt-2">
            <span className="flex items-center gap-1 bg-green-600 text-white text-xs font-bold px-[6px] py-[1px] rounded-sm">
              {ratings.average} <Star className="w-3 h-3 fill-current" />
            </span>
            <span className="text-xs text-myntra-text-light">({ratings.count.toLocaleString()})</span>
          </div>
        )}
      </div>
    </Link>
  );
}
