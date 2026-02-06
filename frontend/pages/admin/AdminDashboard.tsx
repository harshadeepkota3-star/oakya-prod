
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const stats = [
    { label: 'Total Revenue', value: '₹1,24,500', icon: 'fa-indian-rupee-sign', color: 'bg-indigo-100 text-indigo-600' },
    { label: 'Total Orders', value: '154', icon: 'fa-shopping-bag', color: 'bg-green-100 text-green-600' },
    { label: 'Out of Stock', value: '12', icon: 'fa-triangle-exclamation', color: 'bg-red-100 text-red-600' },
    { label: 'Active Coupons', value: '5', icon: 'fa-ticket', color: 'bg-orange-100 text-orange-600' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('oakya_admin');
    navigate('/admin/login');
    window.location.reload();
  };

  const handleRestock = (productName: string) => {
    alert(`Restock request initiated for: ${productName}`);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-indigo-900 text-white flex flex-col">
        <div className="p-6 border-b border-indigo-800">
          <h1 className="text-2xl font-bold tracking-tight">Oakya Admin</h1>
        </div>
        <nav className="flex-grow p-4 space-y-1 overflow-y-auto">
          <Link to="/admin/dashboard" className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-indigo-800 transition text-indigo-200">
            <i className="fa-solid fa-gauge"></i> <span>Dashboard</span>
          </Link>
          <Link to="/admin/categories" className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-indigo-800 transition text-indigo-200">
            <i className="fa-solid fa-list"></i> <span>Categories</span>
          </Link>
          <Link to="/admin/products" className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-indigo-800 transition text-indigo-200">
            <i className="fa-solid fa-box"></i> <span>Products</span>
          </Link>
          <Link to="/admin/orders" className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-indigo-800 transition text-indigo-200">
            <i className="fa-solid fa-truck"></i> <span>Orders</span>
          </Link>
          <Link to="/admin/coupons" className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-indigo-800 transition text-indigo-200">
            <i className="fa-solid fa-ticket"></i> <span>Coupons</span>
          </Link>
          <Link to="/admin/banners" className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-indigo-800 transition text-indigo-200">
            <i className="fa-solid fa-image"></i> <span>Banners</span>
          </Link>
          <Link to="/admin/payments-shipping" className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-indigo-800 transition text-indigo-200">
            <i className="fa-solid fa-credit-card"></i> <span>Payments & Shipping</span>
          </Link>
          <div className="pt-4 mt-4 border-t border-indigo-800 text-[10px] text-indigo-400 uppercase tracking-widest px-4 font-bold">Settings</div>
          <Link to="/admin/settings" className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-indigo-800 transition text-indigo-200">
            <i className="fa-solid fa-gears"></i> <span>Configuration</span>
          </Link>
        </nav>
        <div className="p-4 border-t border-indigo-800">
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg hover:bg-red-600 transition"
          >
            <i className="fa-solid fa-right-from-bracket"></i> <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow overflow-y-auto">
        <header className="bg-white h-16 shadow-sm flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-xl font-bold text-gray-800">Overview</h2>
          <div className="flex items-center space-x-4">
            <div className="relative group">
              <i className="fa-solid fa-bell text-gray-400 text-xl cursor-pointer hover:text-indigo-600 transition"></i>
              <span className="absolute -top-1 -right-1 bg-red-500 w-2 h-2 rounded-full"></span>
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg hidden group-hover:block p-3">
                <p className="text-xs text-gray-500">You have 3 new notifications</p>
              </div>
            </div>
            <img src="https://picsum.photos/40/40" className="w-8 h-8 rounded-full border border-gray-200" alt="Admin" />
          </div>
        </header>

        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <i className={`fa-solid ${stat.icon} text-xl`}></i>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Recent Orders</h3>
              <Link to="/admin/orders" className="text-indigo-600 text-sm font-bold hover:underline">View All</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                  <tr>
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-sm">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <tr key={i} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-medium text-indigo-600">#OAK-10{i}2</td>
                      <td className="px-6 py-4 text-gray-700">Customer Name {i}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-green-50 text-green-600 rounded text-[10px] font-bold uppercase">Delivered</span>
                      </td>
                      <td className="px-6 py-4 font-bold">₹1,249</td>
                      <td className="px-6 py-4 text-right">
                        <Link to={`/admin/orders/${i}`} className="text-gray-400 hover:text-indigo-600"><i className="fa-solid fa-eye"></i></Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-bold text-gray-900 mb-6 flex items-center">
              <i className="fa-solid fa-circle-exclamation text-red-500 mr-2"></i>
              Low Stock Inventory Alerts
            </h3>
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
                  <div className="flex items-center space-x-4">
                    <img src={`https://picsum.photos/50/50?random=${i}`} className="w-10 h-10 rounded object-cover" alt="Product" />
                    <div>
                      <p className="text-sm font-bold text-gray-900">Premium Leather Belt {i}</p>
                      <p className="text-xs text-red-600 font-medium">Only 2 items left in Size: M</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRestock(`Premium Leather Belt ${i}`)}
                    className="bg-white px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 border border-indigo-200 hover:bg-indigo-600 hover:text-white transition"
                  >
                    Restock
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
