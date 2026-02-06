
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Address } from '../../types';

interface CheckoutPageProps {
  user: any;
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ user }) => {
  const navigate = useNavigate();
  const [selectedAddressId, setSelectedAddressId] = useState('a1');
  const [loading, setLoading] = useState(false);

  const addresses: Address[] = [
    { id: 'a1', name: 'John Doe', phone: '9876543210', street: '123, MG Road', city: 'Bangalore', state: 'Karnataka', zip: '560001', isDefault: true },
    { id: 'a2', name: 'John Doe', phone: '9876543210', street: '45, Indiranagar', city: 'Bangalore', state: 'Karnataka', zip: '560038', isDefault: false },
  ];

  const subtotal = 2398;
  const shipping = 49;
  const tax = 215;
  const total = subtotal + shipping + tax;

  const handlePayment = () => {
    setLoading(true);
    // Simulate Oakya/Razorpay Trigger
    setTimeout(() => {
      alert('Payment Successful! Order ID: OAK-12345');
      navigate('/orders');
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Step 1: Address */}
          <section className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900 flex items-center">
                <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center mr-3 text-sm">1</span>
                Shipping Address
              </h2>
              <button className="text-indigo-600 font-bold text-sm">+ Add New</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div 
                  key={addr.id}
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition ${selectedAddressId === addr.id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-100 hover:border-gray-300'}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-gray-900">{addr.name}</span>
                    {addr.isDefault && <span className="bg-gray-100 text-[10px] font-bold px-2 py-0.5 rounded text-gray-500 uppercase tracking-tighter">Default</span>}
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {addr.street}, {addr.city},<br /> {addr.state} - {addr.zip}
                  </p>
                  <p className="text-xs text-gray-600 font-medium mt-2">Ph: {addr.phone}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Step 2: Payment Method */}
          <section className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 flex items-center mb-6">
              <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center mr-3 text-sm">2</span>
              Payment Method
            </h2>
            <div className="space-y-4">
              <div className="flex items-center p-4 border-2 border-indigo-600 bg-indigo-50 rounded-xl">
                <div className="w-6 h-6 rounded-full border-4 border-indigo-600 bg-white mr-4"></div>
                <div className="flex-grow">
                  <p className="text-sm font-bold text-gray-900">Secure Online Payment</p>
                  <p className="text-xs text-gray-500">UPI, Cards, Netbanking powered by Oakya</p>
                </div>
                <div className="flex space-x-2">
                  <i className="fa-brands fa-google-pay text-2xl text-gray-400"></i>
                  <i className="fa-brands fa-cc-visa text-2xl text-gray-400"></i>
                </div>
              </div>
              <div className="flex items-center p-4 border-2 border-gray-100 rounded-xl opacity-50">
                <div className="w-6 h-6 rounded-full border-2 border-gray-300 bg-white mr-4"></div>
                <p className="text-sm font-bold text-gray-400">Cash on Delivery (Disabled)</p>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xl sticky top-24">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Order Summary</h3>
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal (2 Items)</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping Fee</span>
                <span className="text-green-600 font-medium">₹{shipping}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Estimated Tax (GST)</span>
                <span>₹{tax}</span>
              </div>
              <hr className="border-gray-50" />
              <div className="flex justify-between text-xl font-bold text-gray-900">
                <span>Grand Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            <div className="mb-6 p-3 bg-green-50 rounded-lg border border-green-100 flex items-center space-x-3">
              <i className="fa-solid fa-shield-halved text-green-600"></i>
              <span className="text-xs text-green-800 font-medium">100% Secure Transaction & Free Returns</span>
            </div>

            <button 
              onClick={handlePayment}
              disabled={loading}
              className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition flex items-center justify-center space-x-2 ${loading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'}`}
            >
              {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-lock"></i>}
              <span>{loading ? 'Processing...' : `Pay ₹${total}`}</span>
            </button>
            
            <p className="text-[10px] text-center text-gray-400 mt-4 leading-relaxed">
              By placing the order, you agree to our terms of service. You will be redirected to our secure payment gateway.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
