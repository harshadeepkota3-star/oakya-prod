
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const ProductManagement: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([
    { id: '1', name: 'Smartphone Pro Max 1', category: 'Electronics', price: 45999, originalPrice: 49999, sku: 'OAK-SP-001', featured: true, stock: { '64GB': 12, '128GB': 5, '256GB': 0 } },
    { id: '2', name: 'Smartphone Pro Max 2', category: 'Electronics', price: 45999, originalPrice: 49999, sku: 'OAK-SP-002', featured: false, stock: { '64GB': 8, '128GB': 2, '256GB': 1 } },
    { id: '3', name: 'Smartphone Pro Max 3', category: 'Electronics', price: 45999, originalPrice: 49999, sku: 'OAK-SP-003', featured: true, stock: { '64GB': 0, '128GB': 0, '256GB': 0 } },
    { id: '4', name: 'Smartphone Pro Max 4', category: 'Electronics', price: 45999, originalPrice: 49999, sku: 'OAK-SP-004', featured: false, stock: { '64GB': 20, '128GB': 10, '256GB': 5 } },
    { id: '5', name: 'Smartphone Pro Max 5', category: 'Electronics', price: 45999, originalPrice: 49999, sku: 'OAK-SP-005', featured: true, stock: { '64GB': 1, '128GB': 1, '256GB': 0 } },
  ]);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const toggleFeatured = (id: string) => {
    setProducts(products.map(p => p.id === id ? { ...p, featured: !p.featured } : p));
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">Manage your inventory and variant-level stocks</p>
        </div>
        <button 
          onClick={() => navigate('/admin/products/new')}
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition flex items-center space-x-2"
        >
          <i className="fa-solid fa-plus"></i>
          <span>Add New Product</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-50 flex items-center bg-gray-50/50">
          <div className="relative flex-grow max-w-md">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input 
              type="text" 
              placeholder="Search products by name or SKU..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-[10px] text-gray-400 uppercase tracking-widest font-bold">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Variants / Total Stock</th>
                <th className="px-6 py-4">Featured</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <img src={`https://picsum.photos/100/100?random=${parseInt(p.id)+10}`} className="w-12 h-12 rounded-lg object-cover border border-gray-100" alt="Product" />
                      <div>
                        <p className="text-sm font-bold text-gray-900">{p.name}</p>
                        <p className="text-[10px] text-gray-400 font-mono">SKU: {p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-[10px] font-bold uppercase">{p.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-gray-900">₹{p.price}</p>
                    <p className="text-xs text-gray-400 line-through">₹{p.originalPrice}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(p.stock).map(([variant, count]) => (
                        <span key={variant} className={`px-2 py-0.5 rounded text-[10px] font-bold ${count > 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-red-50 text-red-600'}`}>
                          {variant}: {count}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleFeatured(p.id)}
                      className={`w-10 h-5 rounded-full relative flex items-center px-1 transition-colors ${p.featured ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    >
                      <div className={`w-3 h-3 bg-white rounded-full transition-transform ${p.featured ? 'translate-x-5' : 'translate-x-0'} shadow-sm`}></div>
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-3">
                      <Link to={`/admin/products/${p.id}`} className="text-gray-400 hover:text-indigo-600 transition">
                        <i className="fa-solid fa-pen-to-square"></i>
                      </Link>
                      <button 
                        onClick={() => handleDelete(p.id)}
                        className="text-gray-400 hover:text-red-600 transition"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No products found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProductManagement;
