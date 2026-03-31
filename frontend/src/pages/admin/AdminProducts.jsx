import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit, Trash2, Package } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchProducts = () => {
    setLoading(true);
    api.get(`/products?page=${page}&limit=20`)
      .then(({ data }) => {
        if (data.success) {
          setProducts(data.data.products);
          setPagination(data.data.pagination);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, [page]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This action cannot be undone.`)) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-myntra-pink" />
          <h1 className="text-lg font-bold text-myntra-dark">Manage Products</h1>
        </div>
        <Link to="/admin/products/add" className="myntra-btn flex items-center gap-2 text-sm py-2 px-4">
          <PlusCircle className="w-4 h-4" /> Add Product
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-sm" />)}
        </div>
      ) : (
        <>
          <div className="bg-white border border-myntra-border rounded-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-myntra-light">
                <tr>
                  <th className="text-left text-xs font-bold text-myntra-gray uppercase p-3">Product</th>
                  <th className="text-left text-xs font-bold text-myntra-gray uppercase p-3">Brand</th>
                  <th className="text-left text-xs font-bold text-myntra-gray uppercase p-3">Price</th>
                  <th className="text-left text-xs font-bold text-myntra-gray uppercase p-3">Stock</th>
                  <th className="text-left text-xs font-bold text-myntra-gray uppercase p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-50">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images?.[0] || 'https://via.placeholder.com/40x50'}
                          alt=""
                          className="w-[40px] h-[50px] object-cover rounded-sm"
                        />
                        <div>
                          <p className="text-sm font-bold text-myntra-dark truncate max-w-[250px]">{product.name}</p>
                          <p className="text-xs text-myntra-text-light capitalize">{product.gender}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-sm text-myntra-gray">{product.brand}</td>
                    <td className="p-3">
                      <span className="text-sm font-bold">₹{product.price}</span>
                      {product.discount > 0 && (
                        <span className="text-xs text-myntra-orange ml-1">({product.discount}% off)</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className={`text-sm font-bold ${product.totalStock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {product.totalStock}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDelete(product._id, product.name)}
                          className="text-red-400 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 text-sm font-bold rounded-sm ${
                    p === page ? 'bg-myntra-pink text-white' : 'bg-white border border-myntra-border'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
