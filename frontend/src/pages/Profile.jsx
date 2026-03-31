import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, MapPin, Save } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      if (data.success) {
        updateUser(data.data.user);
        toast.success('Profile updated');
      }
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[800px] mx-auto px-4 py-6">
      <h1 className="text-lg font-bold text-myntra-dark mb-6">My Profile</h1>

      <div className="bg-white border border-myntra-border rounded-sm p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-myntra-pink flex items-center justify-center text-white text-xl font-bold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <p className="text-lg font-bold text-myntra-dark">{user?.firstName} {user?.lastName}</p>
            <p className="text-sm text-myntra-gray">{user?.email}</p>
            {user?.role === 'admin' && (
              <span className="text-xs bg-myntra-pink text-white px-2 py-[2px] rounded-sm font-bold">ADMIN</span>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">First Name</label>
              <input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} className="myntra-input" required />
            </div>
            <div>
              <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Last Name</label>
              <input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} className="myntra-input" required />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Email</label>
            <input value={user?.email} className="myntra-input bg-myntra-light" disabled />
          </div>
          <div>
            <label className="text-xs font-bold text-myntra-gray uppercase mb-1 block">Phone</label>
            <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="myntra-input" />
          </div>
          <button type="submit" disabled={loading} className="myntra-btn flex items-center gap-2 disabled:opacity-50">
            <Save className="w-4 h-4" /> {loading ? 'SAVING...' : 'SAVE CHANGES'}
          </button>
        </form>
      </div>
    </div>
  );
}
