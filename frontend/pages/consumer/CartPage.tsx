
import React from 'react';
import { Link } from 'react-router-dom';

const CartPage: React.FC = () => {
  const cartItems = [
    { id: '1', name: 'Cotton Linen Shirt', price: 999, originalPrice: 1299, image: 'https://picsum.photos/100/100?random=10', size: 'M', quantity: 1 },
    { id: '2', name: 'Premium Denim Jeans', price: 1899, originalPrice: 2499, image: 'https://picsum.photos/100/100?random=11', size: '32', quantity: 1 }
  ];

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Bag</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div key={item.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center space-x-4">
              <img src={item.image} alt={item.name} className="w-24 h-24 rounded-lg object-cover" />
              <div className="flex-grow">
                <h3 className="font-bold text-gray-900">{item.name}</h3>
                <p className="text-xs text-gray-500">Size: {item.size}</p>
                <div className="mt-2 flex items-center space-x-4">
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button className="px-3 py-1 hover:bg-gray-50">-</button>
                    <span className="px-3 py-1 text-sm font-bold">{item.quantity}</span>
                    <button className="px-3 py-1 hover:bg-gray-50">+</button>
                  </div>
                  <button className="text-red-500 text-xs font-bold hover:underline">Remove</button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900">₹{item.price}</p>
                <p className="text-xs text-gray-400 line-through">₹{item.originalPrice}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm sticky top-24">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Summary</h3>
            <div className="space-y-4 mb-6 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-green-600 font-bold">FREE</span>
              </div>
              <hr className="border-gray-50" />
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>₹{subtotal}</span>
              </div>
            </div>
            <Link 
              to="/checkout" 
              className="block w-full bg-indigo-600 text-white text-center py-4 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition"
            >
              Checkout Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
