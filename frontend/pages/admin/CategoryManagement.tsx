
import React, { useState } from 'react';

const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState([
    { id: '1', name: 'Electronics', count: 12 },
    { id: '2', name: 'Fashion', count: 45 },
    { id: '3', name: 'Home', count: 8 },
    { id: '4', name: 'Beauty', count: 15 },
  ]);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this category? All associated products will be uncategorized.')) {
      setCategories(categories.filter(c => c.id !== id));
    }
  };

  const handleAdd = () => {
    const name = window.prompt('Enter category name:');
    if (name) {
      setCategories([...categories, { id: Date.now().toString(), name, count: 0 }]);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <button 
          onClick={handleAdd}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold"
        >
          Add Category
        </button>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase font-bold tracking-widest">
            <tr>
              <th className="px-6 py-4">Image</th>
              <th className="px-6 py-4">Category Name</th>
              <th className="px-6 py-4">Product Count</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-6 py-4">
                   <div className="w-10 h-10 rounded bg-indigo-50 flex items-center justify-center text-indigo-600">
                     <i className="fa-solid fa-folder"></i>
                   </div>
                </td>
                <td className="px-6 py-4 font-bold text-gray-900">{cat.name}</td>
                <td className="px-6 py-4 text-gray-500">{cat.count} Products</td>
                <td className="px-6 py-4 text-right space-x-4">
                  <button className="text-indigo-600 hover:underline text-xs font-bold">Edit</button>
                  <button 
                    onClick={() => handleDelete(cat.id)}
                    className="text-red-500 hover:underline text-xs font-bold"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-400">No categories found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CategoryManagement;
