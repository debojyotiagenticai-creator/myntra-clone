import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Truck, RotateCcw, ChevronRight } from 'lucide-react';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => {
        if (data.success) {
          setProduct(data.data.product);
          if (data.data.product.colors?.length > 0) {
            setSelectedColor(data.data.product.colors[0].name);
          }
        }
      })
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }
    await addToCart({
      productId: product._id,
      name: product.name,
      brand: product.brand,
      image: product.images?.[0],
      price: product.price,
      originalPrice: product.originalPrice,
      size: selectedSize,
      color: selectedColor,
      quantity: 1,
    });
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }
    const added = await addToCart({
      productId: product._id,
      name: product.name,
      brand: product.brand,
      image: product.images?.[0],
      price: product.price,
      originalPrice: product.originalPrice,
      size: selectedSize,
      color: selectedColor,
      quantity: 1,
    });
    if (added) navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="animate-pulse aspect-[3/4] bg-gray-200 rounded-sm" />
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-8 bg-gray-200 rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <p className="text-lg font-bold">Product not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1 text-xs text-myntra-text-light mb-4">
        <span>Home</span> <ChevronRight className="w-3 h-3" />
        <span>{product.gender}</span> <ChevronRight className="w-3 h-3" />
        <span>{product.brand}</span> <ChevronRight className="w-3 h-3" />
        <span className="text-myntra-dark">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Images */}
        <div className="space-y-4">
          <div className="bg-gray-50 aspect-[3/4] rounded-sm overflow-hidden">
            <img
              src={product.images?.[activeImage] || 'https://via.placeholder.com/600x800?text=Product'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-20 rounded-sm overflow-hidden border-2 transition-colors ${
                    i === activeImage ? 'border-myntra-pink' : 'border-gray-200'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="text-xl font-bold text-myntra-dark">{product.brand}</h1>
          <p className="text-lg text-myntra-gray mt-1">{product.name}</p>

          {/* Rating */}
          {product.ratings?.count > 0 && (
            <div className="flex items-center gap-2 mt-3">
              <span className="flex items-center gap-1 bg-green-600 text-white text-sm font-bold px-2 py-[2px] rounded-sm">
                {product.ratings.average} <Star className="w-3 h-3 fill-current" />
              </span>
              <span className="text-sm text-myntra-text-light font-medium">
                {product.ratings.count.toLocaleString()} Ratings
              </span>
            </div>
          )}

          <hr className="my-4 border-myntra-border" />

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold text-myntra-dark">₹{product.price}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-lg text-myntra-text-light line-through">MRP ₹{product.originalPrice}</span>
                <span className="text-lg text-myntra-orange font-bold">({product.discount}% OFF)</span>
              </>
            )}
          </div>
          <p className="text-sm text-myntra-green font-bold mt-1">inclusive of all taxes</p>

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-bold text-myntra-dark mb-3 uppercase">
                Color: <span className="font-normal capitalize">{selectedColor}</span>
              </h3>
              <div className="flex gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => setSelectedColor(color.name)}
                    className={`w-10 h-10 rounded-full border-2 transition-all ${
                      selectedColor === color.name ? 'border-myntra-pink scale-110' : 'border-gray-200'
                    }`}
                    style={{ backgroundColor: color.code }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          <div className="mt-6">
            <h3 className="text-sm font-bold text-myntra-dark mb-3 uppercase">Select Size</h3>
            <div className="flex flex-wrap gap-2">
              {product.sizes?.map(({ size, stock }) => (
                <button
                  key={size}
                  onClick={() => stock > 0 && setSelectedSize(size)}
                  disabled={stock === 0}
                  className={`min-w-[50px] h-[50px] rounded-full border-2 text-sm font-bold transition-all ${
                    selectedSize === size
                      ? 'border-myntra-pink bg-myntra-pink text-white'
                      : stock === 0
                      ? 'border-gray-200 text-gray-300 cursor-not-allowed line-through'
                      : 'border-myntra-border text-myntra-dark hover:border-myntra-pink'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            {!selectedSize && <p className="text-xs text-myntra-pink mt-2">Please select a size</p>}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-8">
            <button onClick={handleAddToCart} className="myntra-btn flex-1 flex items-center justify-center gap-2">
              <ShoppingBag className="w-5 h-5" /> ADD TO BAG
            </button>
            <button onClick={handleBuyNow} className="myntra-btn-outline flex-1 flex items-center justify-center gap-2">
              <Heart className="w-5 h-5" /> BUY NOW
            </button>
          </div>

          <hr className="my-6 border-myntra-border" />

          {/* Delivery Info */}
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-myntra-dark flex-shrink-0 mt-1" />
              <div>
                <p className="text-sm font-bold text-myntra-dark">Free Delivery</p>
                <p className="text-xs text-myntra-gray">On orders above ₹799</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="w-5 h-5 text-myntra-dark flex-shrink-0 mt-1" />
              <div>
                <p className="text-sm font-bold text-myntra-dark">Easy Returns</p>
                <p className="text-xs text-myntra-gray">30-day return & exchange policy</p>
              </div>
            </div>
          </div>

          <hr className="my-6 border-myntra-border" />

          {/* Product Description */}
          <div>
            <h3 className="text-sm font-bold text-myntra-dark mb-3 uppercase">Product Details</h3>
            <p className="text-sm text-myntra-gray leading-relaxed">{product.description}</p>
            {product.material && (
              <p className="text-sm text-myntra-gray mt-2"><strong>Material:</strong> {product.material}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
