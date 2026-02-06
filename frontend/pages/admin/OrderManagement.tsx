
import React from 'react';
import { Link } from 'react-router-dom';

const OrderManagement: React.FC = () => {
  const handleStatusChange = (orderId: string, status: string) => {
    alert(`Order #OAK-100${orderId} status updated to: ${status}`);
    // In real app: Update Firestore document
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">All Orders</h1>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase font-bold tracking-widest">
            <tr>
              <th className="px-6 py-4">Order ID</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Items</th>
              <th className="px-6 py-4">Total</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i} className="hover:bg-gray-50/50 transition">
                <td className="px-6 py-4 font-mono font-bold text-indigo-600">#OAK-100{i}</td>
                <td className="px-6 py-4">
                  <p className="text-sm font-bold text-gray-900">Customer {i}</p>
                  <p className="text-xs text-gray-400">9876543210</p>
                </td>
                <td className="px-6 py-4">
                  <select 
                    onChange={(e) => handleStatusChange(i.toString(), e.target.value)}
                    className="bg-gray-50 border border-gray-100 rounded px-2 py-1 text-xs font-bold outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-sm">2 Items</td>
                <td className="px-6 py-4 font-bold text-gray-900">₹2,499</td>
                <td className="px-6 py-4 text-right">
                  <Link to={`/admin/orders/${i}`} className="text-indigo-600 text-xs font-bold hover:underline">Manage</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderManagement;
