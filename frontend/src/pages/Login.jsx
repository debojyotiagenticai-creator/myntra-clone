import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      if (data.success) {
        toast.success('Welcome back!');
        navigate('/');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center bg-myntra-light py-12 px-4">
      <div className="bg-white w-full max-w-[400px] shadow-md">
        <div className="bg-gradient-to-r from-myntra-pink to-rose-400 p-6 text-white">
          <h1 className="text-2xl font-extrabold">Login</h1>
          <p className="text-sm opacity-90 mt-1">Get access to your Orders, Wishlist and Recommendations</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="myntra-input"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="myntra-input"
              required
              minLength={6}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="myntra-btn w-full disabled:opacity-50"
          >
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>
          <div className="text-center pt-4 border-t border-myntra-border mt-4">
            <p className="text-sm text-myntra-gray">
              New to Myntra?{' '}
              <Link to="/register" className="text-myntra-pink font-bold hover:underline">Create an account</Link>
            </p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mt-4">
            <p className="text-xs font-bold text-yellow-800 mb-1">Demo Accounts:</p>
            <p className="text-xs text-yellow-700">Admin: admin@myntra.com / admin123</p>
            <p className="text-xs text-yellow-700">User: user@myntra.com / user123</p>
          </div>
        </form>
      </div>
    </div>
  );
}
