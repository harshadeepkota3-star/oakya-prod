
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ProductEdit: React.FC = () => {
  const { productId } = useParams();
  const navigate = useNavigate();

  const [variants, setVariants] = useState([
    { id: '1', size: 'M', color: 'White', stock: 10, sku: 'SKU001' }
  ]);

  const addVariant = () => {
    setVariants([...variants, { id: Date.now().toString(), size: '', color: '', stock: 0, sku: '' }]);
  };

  const removeVariant = (id: string) => {
    if (variants.length > 1) {
      setVariants(variants.filter(v => v.id !== id));
    } else {
      alert("At least one variant is required.");
    }
  };

  const updateVariant = (id: string, field: string, value: string | number) => {
    setVariants(variants.map(v => v.id === id ? { ...v, [field]: value } : v));
  };

  const handleSave = () => {
    // Perform validation
    if (variants.some(v => !v.size || !v.color)) {
      alert("Please fill in all variant details.");
      return;
    }
    alert(`Product ${productId === 'new' ? 'created' : 'updated'} successfully!`);
    navigate('/admin/products');
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center space-x-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition"><i className="fa-solid fa-arrow-left"></i></button>
        <h1 className="text-2xl font-bold text-gray-900">{productId === 'new' ? 'Add New Product' : 'Edit Product'}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-bold text-gray-900">General Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Product Name</label>
                <input type="text" placeholder="e.g. Classic Cotton T-Shirt" className="w-full px-4 py-2 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Description</label>
                <textarea rows={4} placeholder="Detailed product specifications..." className="w-full px-4 py-2 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
              </div>
            </div>
          </section>

          <section className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Variants & Inventory</h3>
              <button onClick={addVariant} className="text-indigo-600 text-xs font-bold hover:underline">+ Add Variant</button>
            </div>
            <div className="space-y-4">
              {variants.map((v, i) => (
                <div key={v.id} className="relative grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border border-gray-50 bg-gray-50/50 rounded-xl group">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Size</label>
                    <input type="text" placeholder="M, 10, XL" value={v.size} onChange={(e) => updateVariant(v.id, 'size', e.target.value)} className="w-full px-3 py-2 rounded border border-gray-200 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Color</label>
                    <input type="text" placeholder="Red, Blue" value={v.color} onChange={(e) => updateVariant(v.id, 'color', e.target.value)} className="w-full px-3 py-2 rounded border border-gray-200 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Stock</label>
                    <input type="number" placeholder="0" value={v.stock} onChange={(e) => updateVariant(v.id, 'stock', parseInt(e.target.value) || 0)} className="w-full px-3 py-2 rounded border border-gray-200 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">SKU</label>
                    <input type="text" placeholder="SKU-XXXX" value={v.sku} onChange={(e) => updateVariant(v.id, 'sku', e.target.value)} className="w-full px-3 py-2 rounded border border-gray-200 text-sm" />
                  </div>
                  {variants.length > 1 && (
                    <button 
                      onClick={() => removeVariant(v.id)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-sm"
                    >
                      <i className="fa-solid fa-xmark text-[10px]"></i>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-1 space-y-8">
          <section className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-6">Pricing</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Base Price (₹)</label>
                <input type="number" placeholder="1999" className="w-full px-4 py-2 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Discounted Price (₹)</label>
                <input type="number" placeholder="1499" className="w-full px-4 py-2 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
          </section>
          
          <button 
            onClick={handleSave}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition"
          >
            Save Product Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductEdit;
