import { useEffect, useState } from 'react';
import { Users as UsersIcon, Search, Plus, Shield, Store as StoreIcon, User, Mail, Calendar, Edit, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'seller' | 'customer';
  created_at: string;
  updated_at: string;
};

type Seller = {
  id: string;
  user_id: string;
  business_name: string;
  status: string;
};

export default function Users() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'customer' as 'admin' | 'seller' | 'customer',
    business_name: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersRes, sellersRes] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('sellers').select('*'),
      ]);

      setUsers(usersRes.data || []);
      setSellers(sellersRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSellerInfo = (userId: string) => {
    return sellers.find(s => s.user_id === userId);
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newUser),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create user');
      }

      setShowAddModal(false);
      setNewUser({
        email: '',
        password: '',
        full_name: '',
        role: 'customer',
        business_name: '',
      });
      loadData();
    } catch (error: any) {
      alert(error.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-user`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete user');
      }

      loadData();
    } catch (error: any) {
      alert(error.message || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.full_name?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role: string) => {
    const styles = {
      admin: 'bg-black text-white border-black',
      seller: 'bg-neutral-100 text-neutral-800 border-neutral-300',
      customer: 'bg-neutral-100 text-neutral-800 border-neutral-300',
    };
    const icons = {
      admin: Shield,
      seller: StoreIcon,
      customer: User,
    };
    const Icon = icons[role as keyof typeof icons];
    return (
      <span className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold border uppercase tracking-wider ${styles[role as keyof typeof styles]}`}>
        <Icon className="w-3 h-3" />
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading && !showAddModal) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-black tracking-tight">Users</h1>
          <p className="text-neutral-500 mt-2 text-sm uppercase tracking-wide">Account Management</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-5 py-3 bg-black text-white">
            <UsersIcon className="w-5 h-5" />
            <span className="font-medium text-sm uppercase tracking-wide">{users.length} Total</span>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-3 bg-black text-white hover:bg-neutral-800 transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium text-sm uppercase tracking-wide">Add User</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 w-5 h-5" />
          <input
            type="text"
            placeholder="SEARCH USERS..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm uppercase tracking-wide placeholder:text-neutral-400"
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-5 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm uppercase tracking-wide bg-white"
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="seller">Seller</option>
          <option value="customer">Customer</option>
        </select>
      </div>

      <div className="bg-white border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-black text-white border-b border-neutral-900">
              <tr>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  User
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Email
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Role
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Business
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Created
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-16 text-center text-neutral-400 uppercase tracking-wider text-sm">
                    No users found
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const sellerInfo = getSellerInfo(user.id);
                  return (
                    <tr key={user.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 bg-black flex items-center justify-center">
                            <User className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <div className="font-bold text-black text-sm">
                              {user.full_name || 'No name'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2 text-neutral-600 text-sm">
                          <Mail className="w-4 h-4" />
                          <span>{user.email}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">{getRoleBadge(user.role)}</td>
                      <td className="px-8 py-5">
                        {sellerInfo ? (
                          <span className="text-black font-medium text-sm">{sellerInfo.business_name}</span>
                        ) : (
                          <span className="text-neutral-300">-</span>
                        )}
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2 text-neutral-500 text-xs uppercase tracking-wide">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(user.created_at)}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex gap-2">
                          <button
                            className="p-3 text-black hover:bg-neutral-100 transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteUser(user.id)}
                            className="p-3 text-black hover:bg-neutral-100 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8 border-b border-neutral-200">
              <h2 className="text-2xl font-bold text-black uppercase tracking-tight">Add New User</h2>
              <p className="text-neutral-500 mt-2 text-xs uppercase tracking-wide">Create Account</p>
            </div>

            <form onSubmit={createUser} className="p-8 space-y-5">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                  Password *
                </label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  type="text"
                  value={newUser.full_name}
                  onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                  className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                  Role *
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as any })}
                  className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm bg-white"
                >
                  <option value="customer">Customer</option>
                  <option value="seller">Seller</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {newUser.role === 'seller' && (
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    value={newUser.business_name}
                    onChange={(e) => setNewUser({ ...newUser, business_name: e.target.value })}
                    className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm"
                    required={newUser.role === 'seller'}
                  />
                </div>
              )}

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-5 py-4 border border-neutral-300 text-black hover:bg-neutral-50 transition-colors text-sm font-bold uppercase tracking-wide"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-5 py-4 bg-black text-white hover:bg-neutral-800 transition-colors disabled:opacity-50 text-sm font-bold uppercase tracking-wide"
                >
                  {loading ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
