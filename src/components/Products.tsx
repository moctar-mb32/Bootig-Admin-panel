import { useEffect, useState } from 'react';
import { Package, Search, Plus, Edit, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  image_url: string;
  status: 'draft' | 'active' | 'out_of_stock' | 'discontinued';
  featured: boolean;
  created_at: string;
  seller_id: string;
};

type Seller = {
  id: string;
  business_name: string;
};

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, sellersRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('sellers').select('id, business_name'),
      ]);

      setProducts(productsRes.data || []);
      setSellers(sellersRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSellerName = (sellerId: string) => {
    return sellers.find(s => s.id === sellerId)?.business_name || 'Unknown';
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const { error } = await supabase.from('products').delete().eq('id', productId);
      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || product.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-black text-white border-black',
      draft: 'bg-neutral-100 text-neutral-800 border-neutral-300',
      out_of_stock: 'bg-neutral-100 text-neutral-800 border-neutral-300',
      discontinued: 'bg-neutral-100 text-neutral-800 border-neutral-300',
    };
    return (
      <span className={`inline-flex items-center px-4 py-2 text-xs font-bold border uppercase tracking-wider ${styles[status as keyof typeof styles]}`}>
        {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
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
          <h1 className="text-4xl font-bold text-black tracking-tight">Products</h1>
          <p className="text-neutral-500 mt-2 text-sm uppercase tracking-wide">Catalog Management</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-5 py-3 bg-black text-white">
            <Package className="w-5 h-5" />
            <span className="font-medium text-sm uppercase tracking-wide">{products.length} Total</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 w-5 h-5" />
          <input
            type="text"
            placeholder="SEARCH PRODUCTS..."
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
          <option value="draft">Draft</option>
          <option value="out_of_stock">Out of Stock</option>
          <option value="discontinued">Discontinued</option>
        </select>
      </div>

      <div className="bg-white border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-black text-white border-b border-neutral-900">
              <tr>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Product
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Seller
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Price
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Status
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-16 text-center text-neutral-400 uppercase tracking-wider text-sm">
                    No products found
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-neutral-100 flex items-center justify-center overflow-hidden">
                          {product.image_url ? (
                            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package className="w-7 h-7 text-neutral-400" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-black text-sm">{product.name}</div>
                          <div className="text-xs text-neutral-500 line-clamp-1 mt-1">{product.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-neutral-600 text-sm">{getSellerName(product.seller_id)}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="font-bold text-black">
                        ${product.price.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`font-bold ${product.stock_quantity === 0 ? 'text-black' : 'text-black'}`}>
                        {product.stock_quantity}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      {getStatusBadge(product.status)}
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
                          onClick={() => deleteProduct(product.id)}
                          className="p-3 text-black hover:bg-neutral-100 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
