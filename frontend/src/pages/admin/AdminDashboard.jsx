import { Link } from 'react-router-dom';
import { Package, ShoppingBag, PlusCircle, LayoutDashboard } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <div className="max-w-[1000px] mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-6">
        <LayoutDashboard className="w-5 h-5 text-myntra-pink" />
        <h1 className="text-lg font-bold text-myntra-dark">Admin Dashboard</h1>
      </div>

      <div className="bg-gradient-to-r from-myntra-pink to-rose-400 rounded-lg p-6 text-white mb-8">
        <h2 className="text-xl font-bold">Welcome, Admin!</h2>
        <p className="text-sm opacity-90 mt-1">Manage your products, orders, and more from here.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/admin/products" className="bg-white border border-myntra-border rounded-sm p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-myntra-dark">Manage Products</p>
              <p className="text-xs text-myntra-gray mt-1">View, edit & delete products</p>
            </div>
          </div>
        </Link>

        <Link to="/admin/products/add" className="bg-white border border-myntra-border rounded-sm p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <PlusCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-myntra-dark">Add New Product</p>
              <p className="text-xs text-myntra-gray mt-1">List a new product for sale</p>
            </div>
          </div>
        </Link>

        <Link to="/admin/orders" className="bg-white border border-myntra-border rounded-sm p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-myntra-dark">Manage Orders</p>
              <p className="text-xs text-myntra-gray mt-1">Track & update order status</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
