
import React from 'react';
import { Link } from 'react-router-dom';

const OrderHistoryPage: React.FC<{ user: any }> = ({ user }) => {
  const orders = [
    { id: 'OAK-12345', date: '20 Oct 2024', total: 1299, status: 'delivered', items: 1 },
    { id: 'OAK-12346', date: '15 Oct 2024', total: 4599, status: 'shipped', items: 3 },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>
      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">Order ID</p>
                <p className="font-mono font-bold text-indigo-600">{order.id}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">Placed On</p>
                <p className="text-gray-900 font-medium">{order.date}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">Status</p>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  {order.status}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">Total</p>
                <p className="text-gray-900 font-bold">₹{order.total}</p>
              </div>
              <Link 
                to={`/orders/${order.id}`}
                className="bg-indigo-50 text-indigo-600 px-6 py-2 rounded-lg text-sm font-bold hover:bg-indigo-600 hover:text-white transition"
              >
                View Details
              </Link>
            </div>
            <div className="flex -space-x-3">
              {[1, 2].map((i) => (
                <div key={i} className="w-12 h-12 rounded-lg border-2 border-white bg-gray-100 overflow-hidden">
                  <img src={`https://picsum.photos/50/50?random=${i}`} alt="Item" className="w-full h-full object-cover" />
                </div>
              ))}
              <div className="w-12 h-12 rounded-lg border-2 border-white bg-indigo-50 flex items-center justify-center text-[10px] font-bold text-indigo-600">
                +{order.items}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderHistoryPage;
