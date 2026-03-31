import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await register(form);
      if (data.success) {
        toast.success('Account created successfully!');
        navigate('/');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center bg-myntra-light py-12 px-4">
      <div className="bg-white w-full max-w-[400px] shadow-md">
        <div className="bg-gradient-to-r from-myntra-pink to-rose-400 p-6 text-white">
          <h1 className="text-2xl font-extrabold">Sign Up</h1>
          <p className="text-sm opacity-90 mt-1">Join Myntra for exclusive offers and great deals</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input name="firstName" placeholder="First Name" value={form.firstName} onChange={handleChange} className="myntra-input" required />
            <input name="lastName" placeholder="Last Name" value={form.lastName} onChange={handleChange} className="myntra-input" required />
          </div>
          <input name="email" type="email" placeholder="Email Address" value={form.email} onChange={handleChange} className="myntra-input" required />
          <input name="password" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={handleChange} className="myntra-input" required minLength={6} />
          <input name="phone" type="tel" placeholder="Phone Number (optional)" value={form.phone} onChange={handleChange} className="myntra-input" />
          <button type="submit" disabled={loading} className="myntra-btn w-full disabled:opacity-50">
            {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </button>
          <div className="text-center pt-4 border-t border-myntra-border mt-4">
            <p className="text-sm text-myntra-gray">
              Already have an account?{' '}
              <Link to="/login" className="text-myntra-pink font-bold hover:underline">Login</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
