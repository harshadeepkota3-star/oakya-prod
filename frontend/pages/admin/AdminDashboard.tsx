// ═══════════════════════════════════════════════════════════════════════════
// ADMIN DASHBOARD - Production Standalone Version
// ═══════════════════════════════════════════════════════════════════════════

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/dashboard/stats');
        if (res.success && res.data) {
          setStats(res.data as any);
        } else {
          setError('Failed to load dashboard data. Check your permissions.');
        }
      } catch (err) {
        setError('Connection error.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <i className="fa-solid fa-circle-notch fa-spin text-4xl text-black"></i>
    </div>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto bg-white min-h-screen">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter uppercase">Operations</h1>
          <p className="text-gray-500 text-sm font-bold tracking-widest uppercase opacity-70 mt-2">Real-time store performance overview</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 flex items-center">
            <div className="h-3 w-3 bg-green-500 rounded-full mr-3 animate-pulse"></div>
            <span className="text-xs font-black text-gray-900 uppercase tracking-widest">Server Live</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-6 bg-red-50 rounded-2xl border border-red-100 flex items-center">
          <i className="fa-solid fa-triangle-exclamation text-red-500 text-xl mr-4"></i>
          <p className="text-red-700 font-bold uppercase text-xs tracking-widest">{error}</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
        <StatCard
          icon="fa-indian-rupee-sign"
          label="Total Revenue"
          value={`₹${stats?.totalRevenue || 0}`}
          color="bg-black text-white"
        />
        <StatCard
          icon="fa-cart-shopping"
          label="Total Orders"
          value={stats?.totalOrders || 0}
          color="bg-white text-gray-900"
        />
        <StatCard
          icon="fa-layer-group"
          label="Active Products"
          value={stats?.totalProducts || 0}
          color="bg-white text-gray-900"
        />
        <StatCard
          icon="fa-users"
          label="Customers"
          value={stats?.totalUsers || 0}
          color="bg-white text-gray-900"
        />
      </div>

      {/* Table Section */}
      <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-2xl shadow-gray-100">
        <div className="p-8 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Recent Activities</h3>
          <button className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:underline">View All Orders</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Order ID</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats?.recentOrders?.map((order: any) => (
                <tr key={order._id} className="hover:bg-gray-50 transition-all">
                  <td className="px-8 py-6 text-xs font-bold text-gray-900">#{order._id.slice(-6).toUpperCase()}</td>
                  <td className="px-8 py-6 text-xs font-bold text-gray-900">{order.userName || 'Anonymous'}</td>
                  <td className="px-8 py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-xs font-black text-gray-900">₹{order.totalAmount}</td>
                </tr>
              ))}
              {(!stats?.recentOrders || stats.recentOrders.length === 0) && (
                <tr>
                  <td colSpan={4} className="px-8 py-16 text-center text-gray-400 text-xs font-bold uppercase tracking-widest">No recent transactions.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }: any) => (
  <div className={`p-8 rounded-3xl border border-gray-100 flex flex-col items-start ${color} shadow-lg shadow-gray-50 transition-all duration-300 hover:scale-105`}>
    <div className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-6 ${color.includes('white') ? 'bg-gray-50 text-gray-900' : 'bg-white/20 text-white'}`}>
      <i className={`fa-solid ${icon} text-lg`}></i>
    </div>
    <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{label}</p>
    <h4 className="text-3xl font-black tracking-tighter">{value}</h4>
  </div>
);

export default AdminDashboard;
