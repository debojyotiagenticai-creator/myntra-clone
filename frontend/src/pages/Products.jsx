import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, X } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';

const sortOptions = [
  { value: 'newest', label: 'What\'s New' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Customer Rating' },
  { value: 'discount', label: 'Better Discount' },
];

const genderOptions = [
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'kids', label: 'Kids' },
  { value: 'unisex', label: 'Unisex' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const currentGender = searchParams.get('gender') || '';
  const currentCategory = searchParams.get('category') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentSearch = searchParams.get('search') || '';
  const currentPage = parseInt(searchParams.get('page') || '1');
  const currentFeatured = searchParams.get('featured') || '';

  useEffect(() => {
    api.get('/categories').then(({ data }) => {
      if (data.success) setCategories(data.data.categories);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (currentGender) params.append('gender', currentGender);
    if (currentCategory) params.append('category', currentCategory);
    if (currentSort) params.append('sort', currentSort);
    if (currentSearch) params.append('search', currentSearch);
    if (currentFeatured) params.append('featured', currentFeatured);
    params.append('page', currentPage);
    params.append('limit', '20');

    api.get(`/products?${params.toString()}`)
      .then(({ data }) => {
        if (data.success) {
          setProducts(data.data.products);
          setPagination(data.data.pagination);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [currentGender, currentCategory, currentSort, currentSearch, currentPage, currentFeatured]);

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const activeFilters = [];
  if (currentGender) activeFilters.push({ key: 'gender', label: `Gender: ${currentGender}` });
  if (currentCategory) activeFilters.push({ key: 'category', label: 'Category filter' });
  if (currentSearch) activeFilters.push({ key: 'search', label: `Search: ${currentSearch}` });

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-lg font-bold text-myntra-dark">
            {currentSearch ? `Results for "${currentSearch}"` : currentGender ? `${currentGender.charAt(0).toUpperCase() + currentGender.slice(1)}'s Fashion` : 'All Products'}
          </h1>
          <p className="text-sm text-myntra-text-light">
            {pagination.total || 0} items found
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden flex items-center gap-1 text-sm font-bold text-myntra-dark border border-myntra-border px-3 py-2 rounded-sm"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <div className="relative">
            <select
              value={currentSort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="appearance-none border border-myntra-border px-4 py-2 pr-8 rounded-sm text-sm font-bold text-myntra-dark bg-white cursor-pointer"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-myntra-gray pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {activeFilters.map((f) => (
            <span
              key={f.key}
              className="inline-flex items-center gap-1 bg-myntra-light text-sm px-3 py-1 rounded-full"
            >
              {f.label}
              <button onClick={() => updateFilter(f.key, '')} className="hover:text-myntra-pink">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <button onClick={clearFilters} className="text-sm text-myntra-pink font-bold hover:underline">
            Clear All
          </button>
        </div>
      )}

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className={`${showFilters ? 'fixed inset-0 z-50 bg-white p-6 overflow-y-auto' : 'hidden'} lg:block lg:static lg:w-[220px] flex-shrink-0`}>
          {showFilters && (
            <div className="flex items-center justify-between mb-4 lg:hidden">
              <h3 className="font-bold text-lg">Filters</h3>
              <button onClick={() => setShowFilters(false)}><X className="w-5 h-5" /></button>
            </div>
          )}

          {/* Gender Filter */}
          <div className="mb-6">
            <h4 className="font-bold text-sm text-myntra-dark mb-3 uppercase">Gender</h4>
            {genderOptions.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2 py-1 cursor-pointer text-sm text-myntra-gray hover:text-myntra-dark">
                <input
                  type="radio"
                  name="gender"
                  checked={currentGender === opt.value}
                  onChange={() => updateFilter('gender', currentGender === opt.value ? '' : opt.value)}
                  className="accent-myntra-pink"
                />
                {opt.label}
              </label>
            ))}
          </div>

          {/* Category Filter */}
          <div className="mb-6">
            <h4 className="font-bold text-sm text-myntra-dark mb-3 uppercase">Category</h4>
            {categories.map((cat) => (
              <label key={cat._id} className="flex items-center gap-2 py-1 cursor-pointer text-sm text-myntra-gray hover:text-myntra-dark">
                <input
                  type="radio"
                  name="category"
                  checked={currentCategory === cat._id}
                  onChange={() => updateFilter('category', currentCategory === cat._id ? '' : cat._id)}
                  className="accent-myntra-pink"
                />
                {cat.name}
              </label>
            ))}
          </div>

          {showFilters && (
            <button
              onClick={() => setShowFilters(false)}
              className="myntra-btn w-full mt-4 lg:hidden"
            >
              Apply Filters
            </button>
          )}
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 aspect-[3/4] rounded-sm" />
                  <div className="mt-3 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => updateFilter('page', page.toString())}
                      className={`px-4 py-2 text-sm font-bold rounded-sm transition-colors ${
                        page === currentPage
                          ? 'bg-myntra-pink text-white'
                          : 'bg-white border border-myntra-border text-myntra-dark hover:border-myntra-pink'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-lg font-bold text-myntra-dark mb-2">No products found</p>
              <p className="text-sm text-myntra-gray">Try changing filters or search terms</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
