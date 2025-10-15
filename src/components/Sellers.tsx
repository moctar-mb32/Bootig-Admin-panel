import { useEffect, useState } from 'react';
import { Store, Search, CheckCircle, XCircle, Clock, Star, Edit2, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Seller = {
  id: string;
  business_name: string;
  description: string;
  whatsapp_number: string;
  status: 'pending' | 'active' | 'suspended';
  commission_rate: number;
  total_sales: number;
  rating: number;
  created_at: string;
  user_id: string;
};

export default function Sellers() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingSeller, setEditingSeller] = useState<Seller | null>(null);
  const [editForm, setEditForm] = useState({
    business_name: '',
    description: '',
    whatsapp_number: '',
    commission_rate: 0,
    status: 'active' as 'active' | 'suspended' | 'pending'
  });

  useEffect(() => {
    loadSellers();
  }, []);

  const loadSellers = async () => {
    try {
      const { data, error } = await supabase
        .from('sellers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSellers(data || []);
    } catch (error) {
      console.error('Error loading sellers:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSellerStatus = async (sellerId: string, status: 'active' | 'suspended') => {
    try {
      const { error } = await supabase
        .from('sellers')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', sellerId);

      if (error) throw error;
      loadSellers();
    } catch (error) {
      console.error('Error updating seller:', error);
    }
  };

  const openEditModal = (seller: Seller) => {
    setEditingSeller(seller);
    setEditForm({
      business_name: seller.business_name,
      description: seller.description,
      whatsapp_number: seller.whatsapp_number,
      commission_rate: seller.commission_rate,
      status: seller.status
    });
  };

  const closeEditModal = () => {
    setEditingSeller(null);
    setEditForm({
      business_name: '',
      description: '',
      whatsapp_number: '',
      commission_rate: 0,
      status: 'active'
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSeller) return;

    try {
      const { error } = await supabase
        .from('sellers')
        .update({
          business_name: editForm.business_name,
          description: editForm.description,
          whatsapp_number: editForm.whatsapp_number,
          commission_rate: editForm.commission_rate,
          status: editForm.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingSeller.id);

      if (error) throw error;

      closeEditModal();
      loadSellers();
    } catch (error) {
      console.error('Error updating seller:', error);
      alert('Failed to update seller');
    }
  };

  const filteredSellers = sellers.filter((seller) => {
    const matchesSearch = seller.business_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || seller.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-black text-white border-black',
      pending: 'bg-neutral-100 text-neutral-800 border-neutral-300',
      suspended: 'bg-neutral-100 text-neutral-800 border-neutral-300',
    };
    const icons = {
      active: CheckCircle,
      pending: Clock,
      suspended: XCircle,
    };
    const Icon = icons[status as keyof typeof icons];
    return (
      <span className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold border uppercase tracking-wider ${styles[status as keyof typeof styles]}`}>
        <Icon className="w-3 h-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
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
          <h1 className="text-4xl font-bold text-black tracking-tight">Sellers</h1>
          <p className="text-neutral-500 mt-2 text-sm uppercase tracking-wide">Account & Approval Management</p>
        </div>
        <div className="flex items-center gap-2 px-5 py-3 bg-black text-white">
          <Store className="w-5 h-5" />
          <span className="font-medium text-sm uppercase tracking-wide">{sellers.length} Total</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 w-5 h-5" />
          <input
            type="text"
            placeholder="SEARCH SELLERS..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm uppercase tracking-wide placeholder:text-neutral-400"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-5 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm uppercase tracking-wide bg-white"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="bg-white border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-black text-white border-b border-neutral-900">
              <tr>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  ID
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Business Name
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  WhatsApp
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Status
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Total Sales
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Commission
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredSellers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-8 py-16 text-center text-neutral-400 uppercase tracking-wider text-sm">
                    No sellers found
                  </td>
                </tr>
              ) : (
                filteredSellers.map((seller) => (
                  <tr key={seller.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-8 py-5">
                      <span className="font-mono text-xs text-neutral-500">{seller.id.substring(0, 8)}...</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="font-bold text-black text-sm">{seller.business_name}</div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-neutral-600 text-sm">{seller.whatsapp_number || '-'}</span>
                    </td>
                    <td className="px-8 py-5">
                      {getStatusBadge(seller.status)}
                    </td>
                    <td className="px-8 py-5">
                      <span className="font-bold text-black">
                        ${seller.total_sales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-neutral-600 font-medium text-sm">{seller.commission_rate}%</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(seller)}
                          className="px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wide hover:bg-neutral-800 transition-all duration-200 flex items-center gap-2"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        {seller.status === 'pending' && (
                          <button
                            onClick={() => updateSellerStatus(seller.id, 'active')}
                            className="px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wide hover:bg-neutral-800 transition-all duration-200"
                          >
                            Approve
                          </button>
                        )}
                        {seller.status === 'active' && (
                          <button
                            onClick={() => updateSellerStatus(seller.id, 'suspended')}
                            className="px-4 py-2 border border-neutral-300 text-black text-xs font-bold uppercase tracking-wide hover:bg-neutral-100 transition-all duration-200"
                          >
                            Suspend
                          </button>
                        )}
                        {seller.status === 'suspended' && (
                          <button
                            onClick={() => updateSellerStatus(seller.id, 'active')}
                            className="px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wide hover:bg-neutral-800 transition-all duration-200"
                          >
                            Activate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingSeller && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-8 border-b border-neutral-200">
              <h2 className="text-2xl font-bold text-black uppercase tracking-tight">Edit Seller</h2>
              <button
                onClick={closeEditModal}
                className="p-3 hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5 text-black" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                  Business Name
                </label>
                <input
                  type="text"
                  value={editForm.business_name}
                  onChange={(e) => setEditForm({ ...editForm, business_name: e.target.value })}
                  required
                  className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm"
                  placeholder="Enter business name"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors resize-none text-sm"
                  placeholder="Enter business description"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={editForm.whatsapp_number}
                  onChange={(e) => setEditForm({ ...editForm, whatsapp_number: e.target.value })}
                  className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm"
                  placeholder="Enter WhatsApp number"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                  Commission Rate (%)
                </label>
                <input
                  type="number"
                  value={editForm.commission_rate}
                  onChange={(e) => setEditForm({ ...editForm, commission_rate: parseFloat(e.target.value) })}
                  required
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm"
                  placeholder="10.0"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-3 uppercase tracking-wider">
                  Status
                </label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value as 'active' | 'suspended' | 'pending' })}
                  className="w-full px-4 py-4 border border-neutral-300 focus:border-black focus:outline-none transition-colors text-sm bg-white"
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="submit"
                  className="flex-1 px-6 py-4 bg-black text-white font-bold uppercase tracking-wide hover:bg-neutral-800 transition-all duration-200 text-sm"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-6 py-4 border border-neutral-300 text-black font-bold uppercase tracking-wide hover:bg-neutral-50 transition-all duration-200 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
