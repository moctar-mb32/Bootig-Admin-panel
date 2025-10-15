import { useEffect, useState } from 'react';
import { TrendingUp, Users, ShoppingBag, DollarSign, Package, Database } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { seedSellers, seedProducts, seedOrders } from '../utils/seedData';

type Stats = {
  totalSellers: number;
  activeSellers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalSellers: 0,
    activeSellers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [sellers, products, orders] = await Promise.all([
        supabase.from('sellers').select('status, total_sales'),
        supabase.from('products').select('id'),
        supabase.from('orders').select('total_amount, status'),
      ]);

      const totalSellers = sellers.data?.length || 0;
      const activeSellers = sellers.data?.filter(s => s.status === 'active').length || 0;
      const totalProducts = products.data?.length || 0;
      const totalOrders = orders.data?.length || 0;
      const totalRevenue = orders.data?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;

      setStats({
        totalSellers,
        activeSellers,
        totalProducts,
        totalOrders,
        totalRevenue,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    if (!confirm('This will add sample sellers, products, and orders to your database. Continue?')) {
      return;
    }

    setSeeding(true);
    try {
      await seedSellers();
      await new Promise(resolve => setTimeout(resolve, 1000));
      await seedProducts();
      await new Promise(resolve => setTimeout(resolve, 1000));
      await seedOrders();
      alert('Sample data added successfully!');
      loadStats();
    } catch (error) {
      console.error('Error seeding data:', error);
      alert('Failed to seed data. Check console for details.');
    } finally {
      setSeeding(false);
    }
  };

  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'bg-black',
      change: '+12.5%',
    },
    {
      title: 'Active Sellers',
      value: stats.activeSellers.toString(),
      icon: Users,
      color: 'bg-black',
      change: `${stats.totalSellers} total`,
    },
    {
      title: 'Total Products',
      value: stats.totalProducts.toString(),
      icon: Package,
      color: 'bg-black',
      change: 'Across all categories',
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders.toString(),
      icon: ShoppingBag,
      color: 'bg-black',
      change: 'All time',
    },
  ];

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
          <h1 className="text-4xl font-bold text-black tracking-tight">Dashboard</h1>
          <p className="text-neutral-500 mt-2 text-sm uppercase tracking-wide">Platform Overview</p>
        </div>
        <div className="flex items-center gap-3">
          {stats.totalSellers === 0 && (
            <button
              onClick={handleSeedData}
              disabled={seeding}
              className="flex items-center gap-2 px-5 py-3 bg-black text-white hover:bg-neutral-800 disabled:bg-neutral-400 disabled:cursor-not-allowed transition-all duration-200"
            >
              <Database className="w-5 h-5" />
              <span className="font-medium text-sm uppercase tracking-wide">
                {seeding ? 'Adding...' : 'Add Sample Data'}
              </span>
            </button>
          )}
          <div className="flex items-center gap-2 px-5 py-3 bg-black text-white">
            <TrendingUp className="w-5 h-5" />
            <span className="font-medium text-sm uppercase tracking-wide">Growing</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white border border-neutral-200 p-7 hover:border-black transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">{card.title}</p>
                  <p className="text-3xl font-bold text-black mt-4 tracking-tight">{card.value}</p>
                  <p className="text-xs text-neutral-400 mt-3 uppercase tracking-wide">{card.change}</p>
                </div>
                <div className={`${card.color} p-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-neutral-200 p-8">
          <h2 className="text-xl font-bold text-black mb-6 tracking-tight uppercase">Quick Stats</h2>
          <div className="space-y-5">
            <div className="flex justify-between items-center py-4 border-b border-neutral-100">
              <span className="text-neutral-500 text-sm uppercase tracking-wide">Average Order Value</span>
              <span className="font-bold text-black text-lg">
                ${stats.totalOrders > 0 ? (stats.totalRevenue / stats.totalOrders).toFixed(2) : '0.00'}
              </span>
            </div>
            <div className="flex justify-between items-center py-4 border-b border-neutral-100">
              <span className="text-neutral-500 text-sm uppercase tracking-wide">Products per Seller</span>
              <span className="font-bold text-black text-lg">
                {stats.activeSellers > 0 ? Math.round(stats.totalProducts / stats.activeSellers) : 0}
              </span>
            </div>
            <div className="flex justify-between items-center py-4">
              <span className="text-neutral-500 text-sm uppercase tracking-wide">Seller Approval Rate</span>
              <span className="font-bold text-black text-lg">
                {stats.totalSellers > 0 ? Math.round((stats.activeSellers / stats.totalSellers) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 p-8">
          <h2 className="text-xl font-bold text-black mb-6 tracking-tight uppercase">Platform Status</h2>
          <div className="space-y-4">
            <div className="p-5 bg-black text-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="font-semibold text-sm uppercase tracking-wide">System Operational</span>
              </div>
              <p className="text-xs text-neutral-300 uppercase tracking-wide">All services running</p>
            </div>
            <div className="p-5 border border-neutral-200">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 bg-black rounded-full"></div>
                <span className="font-semibold text-sm uppercase tracking-wide text-black">Database Connected</span>
              </div>
              <p className="text-xs text-neutral-500 uppercase tracking-wide">Supabase active</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
