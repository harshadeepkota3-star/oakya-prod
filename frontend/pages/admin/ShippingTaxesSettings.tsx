
import React, { useState } from 'react';

const ShippingTaxesSettings: React.FC = () => {
  const [shipping, setShipping] = useState(49);
  const [tax, setTax] = useState(18);
  const [logo, setLogo] = useState('https://picsum.photos/100/100');

  const handleSave = () => {
    alert('Settings Saved Locally (Simulation)');
  };

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Configuration</h1>
      <p className="text-sm text-gray-500 mb-8">Set up global storefront variables and branding</p>

      <div className="space-y-8">
        {/* Branding */}
        <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Branding</h3>
          <div className="flex items-center space-x-8">
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center bg-gray-50 overflow-hidden mb-2">
                <img src={logo} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <button className="text-[10px] font-bold text-indigo-600 uppercase">Change Logo</button>
            </div>
            <div className="flex-grow space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Store Name</label>
                <input type="text" defaultValue="Oakya Premium" className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Support Email</label>
                <input type="email" defaultValue="hello@oakya.in" className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
              </div>
            </div>
          </div>
        </section>

        {/* Financials */}
        <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
              <i className="fa-solid fa-truck-fast text-indigo-600 mr-3"></i>
              Shipping Charges
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Flat Rate (₹)</label>
                <input 
                  type="number" 
                  value={shipping}
                  onChange={(e) => setShipping(parseInt(e.target.value))}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold" 
                />
              </div>
              <p className="text-[10px] text-gray-400 leading-relaxed italic">This amount will be added to every checkout unless a free shipping coupon is applied.</p>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
              <i className="fa-solid fa-file-invoice-dollar text-indigo-600 mr-3"></i>
              Tax Calculation
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">GST Percentage (%)</label>
                <input 
                  type="number" 
                  value={tax}
                  onChange={(e) => setTax(parseInt(e.target.value))}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold" 
                />
              </div>
              <p className="text-[10px] text-gray-400 leading-relaxed italic">Tax is calculated on the discounted subtotal. Standard GST for apparel is 12%, electronics 18%.</p>
            </div>
          </div>
        </section>

        <div className="flex justify-end pt-4">
          <button 
            onClick={handleSave}
            className="bg-indigo-600 text-white px-10 py-3 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition"
          >
            Save All Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShippingTaxesSettings;
