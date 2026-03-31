import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, X } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminAddProduct() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', brand: '', price: '', originalPrice: '',
    category: '', gender: 'men', material: '', isFeatured: false,
    images: [''], tags: '',
    sizes: [{ size: 'S', stock: 0 }, { size: 'M', stock: 0 }, { size: 'L', stock: 0 }, { size: 'XL', stock: 0 }],
    colors: [{ name: '', code: '#000000' }],
  });

  useEffect(() => {
    api.get('/categories').then(({ data }) => {
      if (data.success) setCategories(data.data.categories);
    });
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSizeChange = (index, field, value) => {
    const newSizes = [...form.sizes];
    newSizes[index][field] = field === 'stock' ? parseInt(value) || 0 : value;
    setForm({ ...form, sizes: newSizes });
  };

  const addSize = () => setForm({ ...form, sizes: [...form.sizes, { size: '', stock: 0 }] });
  const removeSize = (i) => setForm({ ...form, sizes: form.sizes.filter((_, idx) => idx !== i) });

  const handleColorChange = (index, field, value) => {
    const newColors = [...form.colors];
    newColors[index][field] = value;
    setForm({ ...form, colors: newColors });
  };

  const addColor = () => setForm({ ...form, colors: [...form.colors, { name: '', code: '#000000' }] });
  const removeColor = (i) => setForm({ ...form, colors: form.colors.filter((_, idx) => idx !== i) });

  const handleImageChange = (index, value) => {
    const newImages = [...form.images];
    newImages[index] = value;
    setForm({ ...form, images: newImages });
  };

  const addImage = () => setForm({ ...form, images: [...form.images, ''] });
  const removeImage = (i) => setForm({ ...form, images: form.images.filter((_, idx) => idx !== i) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || Number(form.price),
        images: form.images.filter(Boolean),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        colors: form.colors.filter(c => c.name),
      };
      const { data } = await api.post('/products', payload);
      if (data.success) {
        toast.success('Product added successfully!');
        navigate('/admin/products');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[800px] mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-6">
        <PlusCircle className="w-5 h-5 text-myntra-pink" />
        <h1 className="text-lg font-bold text-myntra-dark">Add New Product</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white border border-myntra-border rounded-sm p-6">
          <h2 className="text-sm font-bold text-myntra-dark uppercase mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Product Name*</label>
              <input name="name" value={form.name} onChange={handleChange} className="myntra-input" required />
            </div>
            <div>
              <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Description*</label>
              <textarea name="description" value={form.description} onChange={handleChange} className="myntra-input min-h-[100px]" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Brand*</label>
                <input name="brand" value={form.brand} onChange={handleChange} className="myntra-input" required />
              </div>
              <div>
                <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Material</label>
                <input name="material" value={form.material} onChange={handleChange} className="myntra-input" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Price (₹)*</label>
                <input name="price" type="number" min="0" value={form.price} onChange={handleChange} className="myntra-input" required />
              </div>
              <div>
                <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">MRP (₹)</label>
                <input name="originalPrice" type="number" min="0" value={form.originalPrice} onChange={handleChange} className="myntra-input" />
              </div>
              <div>
                <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Gender*</label>
                <select name="gender" value={form.gender} onChange={handleChange} className="myntra-input">
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="kids">Kids</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Category*</label>
                <select name="category" value={form.category} onChange={handleChange} className="myntra-input" required>
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Tags (comma-separated)</label>
                <input name="tags" value={form.tags} onChange={handleChange} className="myntra-input" placeholder="casual, cotton, summer" />
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange} className="accent-myntra-pink" />
              <span className="text-sm font-medium">Featured Product (shown on homepage)</span>
            </label>
          </div>
        </div>

        {/* Images */}
        <div className="bg-white border border-myntra-border rounded-sm p-6">
          <h2 className="text-sm font-bold text-myntra-dark uppercase mb-4">Images</h2>
          <div className="space-y-2">
            {form.images.map((img, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={img}
                  onChange={(e) => handleImageChange(i, e.target.value)}
                  placeholder="Image URL"
                  className="myntra-input flex-1"
                />
                {form.images.length > 1 && (
                  <button type="button" onClick={() => removeImage(i)} className="text-red-400 hover:text-red-600 px-2">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addImage} className="text-myntra-pink text-sm font-bold hover:underline">
              + Add Image URL
            </button>
          </div>
        </div>

        {/* Sizes */}
        <div className="bg-white border border-myntra-border rounded-sm p-6">
          <h2 className="text-sm font-bold text-myntra-dark uppercase mb-4">Sizes & Stock</h2>
          <div className="space-y-2">
            {form.sizes.map((s, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  value={s.size}
                  onChange={(e) => handleSizeChange(i, 'size', e.target.value)}
                  placeholder="Size"
                  className="myntra-input w-24"
                />
                <input
                  type="number"
                  min="0"
                  value={s.stock}
                  onChange={(e) => handleSizeChange(i, 'stock', e.target.value)}
                  placeholder="Stock"
                  className="myntra-input w-24"
                />
                <button type="button" onClick={() => removeSize(i)} className="text-red-400 hover:text-red-600 px-2">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button type="button" onClick={addSize} className="text-myntra-pink text-sm font-bold hover:underline">
              + Add Size
            </button>
          </div>
        </div>

        {/* Colors */}
        <div className="bg-white border border-myntra-border rounded-sm p-6">
          <h2 className="text-sm font-bold text-myntra-dark uppercase mb-4">Colors</h2>
          <div className="space-y-2">
            {form.colors.map((c, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  value={c.name}
                  onChange={(e) => handleColorChange(i, 'name', e.target.value)}
                  placeholder="Color name"
                  className="myntra-input flex-1"
                />
                <input
                  type="color"
                  value={c.code}
                  onChange={(e) => handleColorChange(i, 'code', e.target.value)}
                  className="w-10 h-10 border border-myntra-border rounded cursor-pointer"
                />
                {form.colors.length > 1 && (
                  <button type="button" onClick={() => removeColor(i)} className="text-red-400 hover:text-red-600 px-2">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addColor} className="text-myntra-pink text-sm font-bold hover:underline">
              + Add Color
            </button>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="myntra-btn-outline flex-1">CANCEL</button>
          <button type="submit" disabled={loading} className="myntra-btn flex-1 disabled:opacity-50">
            {loading ? 'ADDING PRODUCT...' : 'ADD PRODUCT'}
          </button>
        </div>
      </form>
    </div>
  );
}
