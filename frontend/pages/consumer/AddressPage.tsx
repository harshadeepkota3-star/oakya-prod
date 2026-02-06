
import React from 'react';

const AddressPage: React.FC<{ user: any }> = ({ user }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Manage Addresses</h1>
        <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold text-sm">+ Add New</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border-2 border-indigo-600 bg-indigo-50/30 relative">
          <span className="absolute top-4 right-4 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">Default</span>
          <h3 className="font-bold text-gray-900 mb-2">Home</h3>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            John Doe<br />
            123, MG Road, Bangalore<br />
            Karnataka - 560001
          </p>
          <div className="flex space-x-4">
            <button className="text-indigo-600 text-xs font-bold hover:underline">Edit</button>
            <button className="text-red-500 text-xs font-bold hover:underline">Delete</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressPage;
