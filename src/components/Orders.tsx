import { useEffect, useState } from 'react';
import { ShoppingBag, Search, Eye, Printer, X, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { seedOrders } from '../utils/seedData';

type Order = {
  id: string;
  order_number: string;
  customer_id: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  shipping_address: any;
  created_at: string;
};

type Profile = {
  id: string;
  full_name: string | null;
  email: string;
};

type OrderItem = {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  subtotal: number;
  products?: {
    name: string;
    description: string;
  };
};

type OrderDetails = Order & {
  order_items: OrderItem[];
  profiles?: Profile;
};

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<OrderDetails | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersRes, profilesRes] = await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('profiles').select('id, full_name, email'),
      ]);

      setOrders(ordersRes.data || []);
      setProfiles(profilesRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCustomerName = (customerId: string) => {
    const profile = profiles.find(p => p.id === customerId);
    return profile?.full_name || profile?.email || 'Unknown';
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const loadOrderDetails = async (orderId: string) => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          profiles:customer_id (id, full_name, email),
          order_items (
            id,
            product_id,
            quantity,
            price,
            subtotal,
            products (name, description)
          )
        `)
        .eq('id', orderId)
        .single();

      if (error) throw error;
      setSelectedOrder(data as OrderDetails);
      setViewingInvoice(true);
    } catch (error) {
      console.error('Error loading order details:', error);
      alert('Failed to load order details');
    }
  };

  const printInvoice = () => {
    window.print();
  };

  const handleSeedOrders = async () => {
    if (!confirm('This will add sample orders to your database. Continue?')) {
      return;
    }

    setSeeding(true);
    try {
      await seedOrders();
      alert('Sample orders added successfully!');
      loadData();
    } catch (error) {
      console.error('Error seeding orders:', error);
      alert('Failed to seed orders. Check console for details.');
    } finally {
      setSeeding(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getCustomerName(order.customer_id).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-neutral-100 text-neutral-800 border-neutral-300',
      processing: 'bg-black text-white border-black',
      shipped: 'bg-neutral-100 text-neutral-800 border-neutral-300',
      delivered: 'bg-black text-white border-black',
      cancelled: 'bg-neutral-100 text-neutral-800 border-neutral-300',
    };
    return (
      <span className={`inline-flex items-center px-4 py-2 text-xs font-bold border uppercase tracking-wider ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
          <h1 className="text-4xl font-bold text-black tracking-tight">Orders</h1>
          <p className="text-neutral-500 mt-2 text-sm uppercase tracking-wide">Customer Order Management</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSeedOrders}
            disabled={seeding}
            className="flex items-center gap-2 px-5 py-3 bg-black text-white hover:bg-neutral-800 disabled:bg-neutral-400 disabled:cursor-not-allowed transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium text-sm uppercase tracking-wide">
              {seeding ? 'Adding...' : 'Add Sample Orders'}
            </span>
          </button>
          <div className="flex items-center gap-2 px-5 py-3 bg-black text-white">
            <ShoppingBag className="w-5 h-5" />
            <span className="font-medium text-sm uppercase tracking-wide">{orders.length} Total</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 w-5 h-5" />
          <input
            type="text"
            placeholder="SEARCH ORDERS..."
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
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-black text-white border-b border-neutral-900">
              <tr>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Order Number
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Date
                </th>
                <th className="px-8 py-5 text-left text-xs font-bold uppercase tracking-wider">
                  Total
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
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-16 text-center text-neutral-400 uppercase tracking-wider text-sm">
                    No orders found
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-8 py-5">
                      <span className="font-bold text-black text-sm">{order.order_number}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-neutral-600 text-sm">{getCustomerName(order.customer_id)}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-neutral-500 text-xs uppercase tracking-wide">{formatDate(order.created_at)}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="font-bold text-black">
                        ${order.total_amount.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex gap-2">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'processing')}
                            className="px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wide hover:bg-neutral-800 transition-all duration-200"
                          >
                            Process
                          </button>
                        )}
                        {order.status === 'processing' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'shipped')}
                            className="px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wide hover:bg-neutral-800 transition-all duration-200"
                          >
                            Ship
                          </button>
                        )}
                        {order.status === 'shipped' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'delivered')}
                            className="px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wide hover:bg-neutral-800 transition-all duration-200"
                          >
                            Deliver
                          </button>
                        )}
                        <button
                          onClick={() => loadOrderDetails(order.id)}
                          className="p-3 text-black hover:bg-neutral-100 transition-colors"
                          title="View Invoice"
                        >
                          <Printer className="w-4 h-4" />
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

      {viewingInvoice && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 print:bg-white print:relative print:inset-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto print:shadow-none print:max-h-none">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 print:hidden">
              <h2 className="text-2xl font-bold text-slate-900">Invoice</h2>
              <div className="flex gap-2">
                <button
                  onClick={printInvoice}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button
                  onClick={() => setViewingInvoice(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-slate-600" />
                </button>
              </div>
            </div>

            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">FACTURE</h1>
                  <p className="text-slate-600">Order #{selectedOrder.order_number}</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Date: {new Date(selectedOrder.created_at).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <h2 className="text-xl font-bold text-slate-900 mb-2">E-Commerce Platform</h2>
                  <p className="text-sm text-slate-600">123 Business Street</p>
                  <p className="text-sm text-slate-600">City, State 12345</p>
                  <p className="text-sm text-slate-600">contact@ecommerce.com</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">FACTURER À:</h3>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="font-semibold text-slate-900">
                      {selectedOrder.profiles?.full_name || selectedOrder.profiles?.email || 'Customer'}
                    </p>
                    <p className="text-sm text-slate-600">{selectedOrder.profiles?.email}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">LIVRER À:</h3>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    {selectedOrder.shipping_address && (
                      <>
                        <p className="font-semibold text-slate-900">{selectedOrder.shipping_address.name}</p>
                        <p className="text-sm text-slate-600">{selectedOrder.shipping_address.street}</p>
                        <p className="text-sm text-slate-600">
                          {selectedOrder.shipping_address.city}, {selectedOrder.shipping_address.state} {selectedOrder.shipping_address.zip}
                        </p>
                        <p className="text-sm text-slate-600">{selectedOrder.shipping_address.country}</p>
                        <p className="text-sm text-slate-600">{selectedOrder.shipping_address.phone}</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <table className="w-full">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold">ARTICLE</th>
                      <th className="px-4 py-3 text-right text-sm font-semibold">PRIX UNITAIRE</th>
                      <th className="px-4 py-3 text-right text-sm font-semibold">QUANTITÉ</th>
                      <th className="px-4 py-3 text-right text-sm font-semibold">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {selectedOrder.order_items?.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-semibold text-slate-900">{item.products?.name}</p>
                            <p className="text-xs text-slate-500">{item.products?.description}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-900">
                          ${item.price.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-900">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          ${item.subtotal.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end mb-8">
                <div className="w-64">
                  <div className="flex justify-between py-2 border-b border-slate-200">
                    <span className="text-slate-600">Sous-total:</span>
                    <span className="font-semibold text-slate-900">
                      ${selectedOrder.total_amount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200">
                    <span className="text-slate-600">TVA (0%):</span>
                    <span className="font-semibold text-slate-900">$0.00</span>
                  </div>
                  <div className="flex justify-between py-3 bg-slate-900 text-white px-4 rounded-lg mt-2">
                    <span className="font-bold">TOTAL:</span>
                    <span className="font-bold text-xl">
                      ${selectedOrder.total_amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-6">
                <p className="text-sm text-slate-600 text-center">
                  Merci pour votre commande!
                </p>
                <p className="text-xs text-slate-500 text-center mt-2">
                  Pour toute question concernant cette facture, veuillez nous contacter à contact@ecommerce.com
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
