import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-myntra-light border-t border-myntra-border mt-12">
      <div className="max-w-[1280px] mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-myntra-gray mb-4">Online Shopping</h4>
            <ul className="space-y-2">
              <li><Link to="/products?gender=men" className="text-sm text-myntra-gray hover:text-myntra-dark">Men</Link></li>
              <li><Link to="/products?gender=women" className="text-sm text-myntra-gray hover:text-myntra-dark">Women</Link></li>
              <li><Link to="/products?gender=kids" className="text-sm text-myntra-gray hover:text-myntra-dark">Kids</Link></li>
              <li><Link to="/products" className="text-sm text-myntra-gray hover:text-myntra-dark">Home & Living</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-myntra-gray mb-4">Useful Links</h4>
            <ul className="space-y-2">
              <li><Link to="/orders" className="text-sm text-myntra-gray hover:text-myntra-dark">Track Orders</Link></li>
              <li><Link to="/products" className="text-sm text-myntra-gray hover:text-myntra-dark">All Products</Link></li>
              <li><span className="text-sm text-myntra-gray">Blog</span></li>
              <li><span className="text-sm text-myntra-gray">Careers</span></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-myntra-gray mb-4">Customer Policies</h4>
            <ul className="space-y-2">
              <li><span className="text-sm text-myntra-gray">Contact Us</span></li>
              <li><span className="text-sm text-myntra-gray">FAQ</span></li>
              <li><span className="text-sm text-myntra-gray">T&C</span></li>
              <li><span className="text-sm text-myntra-gray">Return Policy</span></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-myntra-gray mb-4">Experience Myntra App</h4>
            <p className="text-sm text-myntra-gray mb-4">Download the Myntra app for the best shopping experience</p>
            <h4 className="font-bold text-xs uppercase tracking-wider text-myntra-gray mb-3 mt-6">Keep in Touch</h4>
            <div className="flex gap-3">
              <span className="w-8 h-8 bg-myntra-dark rounded-full flex items-center justify-center text-white text-xs font-bold">f</span>
              <span className="w-8 h-8 bg-myntra-dark rounded-full flex items-center justify-center text-white text-xs font-bold">t</span>
              <span className="w-8 h-8 bg-myntra-dark rounded-full flex items-center justify-center text-white text-xs font-bold">in</span>
            </div>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-myntra-border text-center">
          <p className="text-sm text-myntra-text-light">
            &copy; 2026 <span className="text-myntra-pink font-bold">MYNTRA</span> Clone. Built with Microservices Architecture.
          </p>
          <p className="text-xs text-myntra-text-light mt-1">
            100% ORIGINAL products | Free Delivery* | Easy returns
          </p>
        </div>
      </div>
    </footer>
  );
}
