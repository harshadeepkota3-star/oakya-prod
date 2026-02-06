// ═══════════════════════════════════════════════════════════════════════════
// ORDER HISTORY PAGE - Production Standalone Version
// ═══════════════════════════════════════════════════════════════════════════

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';

const OrderHistoryPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await api.get('/orders/my-orders');
        if (res.success) {
          setOrders(res.data as any[]);
        } else {
          setError('Failed to load your orders.');
        }
      } catch (err) {
        setError('Connection to service lost.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <i className="fa-solid fa-circle-notch fa-spin text-4xl text-black"></i>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="mb-12">
        <span className="text-indigo-600 font-black text-[10px] uppercase tracking-[3px] mb-2 block">Purchase Records</span>
        <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase">My Order History</h1>
      </div>

      {error && (
        <div className="p-6 bg-red-50 rounded-2xl border border-red-100 mb-8 text-red-700 font-bold uppercase text-xs tracking-widest">
          {error}
        </div>
      )}

      <div className="space-y-8">
        {orders.length > 0 ? orders.map((order) => (
          <div key={order._id} className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm hover:shadow-2xl hover:border-black transition-all duration-500 group">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-8">
              <div className="flex-1">
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-2 opacity-60">Order Reference</p>
                <p className="font-mono font-black text-gray-900 text-lg">#{order._id.slice(-8).toUpperCase()}</p>
              </div>
              <div className="flex-1">
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-2 opacity-60">Transaction Date</p>
                <p className="text-gray-900 font-black uppercase text-xs tracking-tighter">{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex-1">
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-2 opacity-60">Fulfillment</p>
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${order.orderStatus === 'delivered' ? 'bg-green-100 text-green-700' :
                  order.orderStatus === 'shipped' ? 'bg-indigo-100 text-indigo-700' :
                    order.orderStatus === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                  {order.orderStatus}
                </span>
              </div>
              <div className="flex-1 text-right md:text-left">
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-2 opacity-60">Amount Paid</p>
                <p className="text-gray-900 font-black text-xl tracking-tighter">₹{order.totalAmount}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-8 border-t border-gray-50">
              <div className="flex -space-x-4">
                {(order.items || []).slice(0, 3).map((item: any, i: number) => (
                  <div key={i} className="w-16 h-16 rounded-2xl border-4 border-white bg-gray-50 overflow-hidden shadow-sm scale-110 group-hover:scale-125 transition-transform duration-700">
                    <img src={item.image || `https://picsum.photos/100/100?sig=${i}`} alt="Item" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                  </div>
                ))}
                {order.items?.length > 3 && (
                  <div className="w-16 h-16 rounded-2xl border-4 border-white bg-black flex items-center justify-center text-[10px] font-black text-white relative z-10">
                    +{order.items.length - 3}
                  </div>
                )}
              </div>

              <Link
                to={`/orders/${order._id}`}
                className="bg-black text-white px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[2px] transition-all hover:bg-indigo-600 shadow-xl shadow-gray-200"
              >
                Inspect Order
              </Link>
            </div>
          </div>
        )) : (
          <div className="py-24 text-center border-2 border-dashed border-gray-100 rounded-[2rem]">
            <i className="fa-solid fa-box-open text-5xl text-gray-100 mb-6 block"></i>
            <p className="text-gray-400 font-black uppercase tracking-widest text-xs">You haven't placed any orders yet.</p>
            <Link to="/shop" className="mt-8 inline-block text-indigo-600 font-black uppercase tracking-widest text-[10px] hover:underline">Start Shopping <i className="fa-solid fa-arrow-right ml-2 text-xs"></i></Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistoryPage;
