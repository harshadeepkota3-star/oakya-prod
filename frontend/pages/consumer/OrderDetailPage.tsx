
import React from 'react';
import { useParams } from 'react-router-dom';

const OrderDetailPage: React.FC = () => {
  const { orderId } = useParams();

  const handlePrint = () => window.print();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8 print:hidden">
        <h1 className="text-3xl font-bold text-gray-900">Order Summary</h1>
        <button 
          onClick={handlePrint}
          className="bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center space-x-2"
        >
          <i className="fa-solid fa-print"></i>
          <span>Print Invoice</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm print:shadow-none print:border-none">
        <div className="flex justify-between mb-12">
          <div>
            <h2 className="text-2xl font-bold text-indigo-600 mb-2">OAKYA</h2>
            <p className="text-sm text-gray-500">Invoice: {orderId}</p>
            <p className="text-sm text-gray-500">Date: 20 Oct 2024</p>
          </div>
          <div className="text-right">
            <h3 className="font-bold text-gray-900 mb-2">Shipping To:</h3>
            <p className="text-sm text-gray-600">John Doe</p>
            <p className="text-sm text-gray-600">123, MG Road, Bangalore</p>
            <p className="text-sm text-gray-600">Karnataka - 560001</p>
            <p className="text-sm text-gray-600">Ph: 9876543210</p>
          </div>
        </div>

        <table className="w-full text-left mb-12">
          <thead className="border-b border-gray-100 text-[10px] text-gray-400 uppercase tracking-widest font-bold">
            <tr>
              <th className="py-4">Item Details</th>
              <th className="py-4 text-center">Qty</th>
              <th className="py-4 text-right">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            <tr>
              <td className="py-4 flex items-center space-x-4">
                <div className="w-12 h-12 rounded bg-gray-50 overflow-hidden print:hidden">
                   <img src="https://picsum.photos/50/50" className="object-cover w-full h-full" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Cotton Linen Shirt</p>
                  <p className="text-xs text-gray-500">Size: M | Color: White</p>
                </div>
              </td>
              <td className="py-4 text-center text-sm">1</td>
              <td className="py-4 text-right text-sm font-bold">₹999</td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-full max-w-xs space-y-3">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>₹999</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Shipping Fee</span>
              <span>₹49</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Tax (GST)</span>
              <span>₹120</span>
            </div>
            <hr className="border-gray-50" />
            <div className="flex justify-between text-xl font-bold text-indigo-600">
              <span>Grand Total</span>
              <span>₹1,168</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
