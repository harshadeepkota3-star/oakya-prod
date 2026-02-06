
import React, { useState } from 'react';

const CouponManagement: React.FC = () => {
  const [coupons, setCoupons] = useState([
    { id: '1', code: 'FESTIVE20', discount: '20% OFF Site-wide', expiry: '31 Dec 2024', status: 'Active' },
    { id: '2', code: 'WELCOME10', discount: '10% OFF First Order', expiry: '31 Dec 2024', status: 'Active' },
    { id: '3', code: 'FREESHIP', discount: 'Free Shipping', expiry: '15 Nov 2024', status: 'Active' },
  ]);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to disable and delete this coupon code?')) {
      setCoupons(coupons.filter(c => c.id !== id));
    }
  };

  const handleAdd = () => {
    const code = window.prompt('Enter new coupon code:');
    if (code) {
      setCoupons([...coupons, { id: Date.now().toString(), code: code.toUpperCase(), discount: 'Custom Discount', expiry: '31 Dec 2024', status: 'Active' }]);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Coupons</h1>
        <button 
          onClick={handleAdd}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold"
        >
          New Coupon
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coupons.map((coupon) => (
          <div key={coupon.id} className="bg-white p-6 rounded-2xl border border-dashed border-indigo-200 shadow-sm relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-indigo-50 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <h4 className="text-xl font-black text-indigo-600 mb-2">{coupon.code}</h4>
            <p className="text-sm font-bold text-gray-900">{coupon.discount}</p>
            <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest">Expires: {coupon.expiry}</p>
            <div className="mt-6 flex justify-between items-center relative z-10">
               <span className="text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded font-bold uppercase">{coupon.status}</span>
               <button 
                onClick={() => handleDelete(coupon.id)}
                className="text-red-500 text-xs font-bold hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {coupons.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-400 border-2 border-dashed rounded-2xl">
            No active coupons found. Click "New Coupon" to create one.
          </div>
        )}
      </div>
    </div>
  );
};

export default CouponManagement;
