
import React, { useState } from 'react';

const PaymentsShippingManagement: React.FC = () => {
  const [razorpayKey, setRazorpayKey] = useState('rzp_test_9238492');
  const [shiprocketToken, setShiprocketToken] = useState('Bearer xxxx_yyyy_zzzz');
  const [isRazorpayActive, setIsRazorpayActive] = useState(true);
  const [isCodActive, setIsCodActive] = useState(false);

  const handleSave = () => {
    alert('Payment and Shipping credentials updated successfully.');
  };

  return (
    <div className="p-8 max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Payments & Shipping</h1>
      <p className="text-sm text-gray-500 mb-8">Manage API integrations for Oakya and Shiprocket</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Payment Configuration */}
        <section className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center">
            <i className="fa-solid fa-credit-card text-indigo-600 mr-3"></i>
            Payment Gateways
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center space-x-3">
                <i className="fa-brands fa-cc-razorpay text-2xl text-indigo-600"></i>
                <div>
                  <p className="text-sm font-bold">Razorpay (via Oakya)</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Active Integration</p>
                </div>
              </div>
              <button 
                onClick={() => setIsRazorpayActive(!isRazorpayActive)}
                className={`w-10 h-5 rounded-full relative flex items-center px-1 transition-colors ${isRazorpayActive ? 'bg-indigo-600' : 'bg-gray-300'}`}
              >
                <div className={`w-3 h-3 bg-white rounded-full transition-transform ${isRazorpayActive ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Oakya API Key</label>
              <input 
                type="password" 
                value={razorpayKey}
                onChange={(e) => setRazorpayKey(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-mono"
              />
            </div>

            <hr className="border-gray-50" />

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center space-x-3">
                <i className="fa-solid fa-money-bill-wave text-2xl text-green-600"></i>
                <p className="text-sm font-bold">Cash on Delivery</p>
              </div>
              <button 
                onClick={() => setIsCodActive(!isCodActive)}
                className={`w-10 h-5 rounded-full relative flex items-center px-1 transition-colors ${isCodActive ? 'bg-indigo-600' : 'bg-gray-300'}`}
              >
                <div className={`w-3 h-3 bg-white rounded-full transition-transform ${isCodActive ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>
          </div>
        </section>

        {/* Shipping Configuration */}
        <section className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center">
            <i className="fa-solid fa-truck-fast text-indigo-600 mr-3"></i>
            Shipping Partner
          </h3>
          
          <div className="space-y-4">
            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
               <img src="https://cdn.shiprocket.in/sr-logo.png" className="h-8 mb-2 grayscale" alt="Shiprocket" />
               <p className="text-xs text-indigo-600 font-medium">Automatic order sync and tracking is enabled via Cloud Functions.</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Shiprocket Auth Token</label>
              <textarea 
                rows={3}
                value={shiprocketToken}
                onChange={(e) => setShiprocketToken(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Weight Method</label>
                  <select className="w-full bg-gray-50 border border-gray-200 px-3 py-2 rounded text-xs font-bold">
                    <option>Per Product</option>
                    <option>Per Order (Average)</option>
                  </select>
               </div>
               <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Pickup Pincode</label>
                  <input type="text" defaultValue="560001" className="w-full bg-gray-50 border border-gray-200 px-3 py-2 rounded text-xs font-bold" />
               </div>
            </div>
          </div>
        </section>
      </div>

      <div className="flex justify-end mt-8">
        <button 
          onClick={handleSave}
          className="bg-indigo-600 text-white px-10 py-4 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition"
        >
          Update Configurations
        </button>
      </div>
    </div>
  );
};

export default PaymentsShippingManagement;
