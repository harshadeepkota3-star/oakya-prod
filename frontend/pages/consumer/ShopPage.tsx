// ═══════════════════════════════════════════════════════════════════════════
// SHOP PAGE - Production API Implementation
// ═══════════════════════════════════════════════════════════════════════════

import React, { useState, useEffect } from 'react';
import ProductCard from '../../components/ProductCard';
import { api } from '../../services/api';

const ShopPage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [error, setError] = useState('');

  // ─────────────────────────────────────────────────────────────────────────────
  // Data Fetching
  // ─────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchShopData = async () => {
      try {
        setLoading(true);
        setError('');

        // Fetch products and categories in parallel
        const [prodRes, catRes] = await Promise.all([
          api.get('/products'),
          api.get('/admin/categories')
        ]);

        if (prodRes.success && prodRes.data) {
          setProducts(prodRes.data as any[]);
        }

        if (catRes.success && Array.isArray(catRes.data)) {
          const catNames = (catRes.data as any[]).map((c: any) => c.name);
          setCategories(['All', ...catNames]);
        }
      } catch (err) {
        setError('Failed to load products. Connection to service unavailable.');
        console.error('Shop fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchShopData();
  }, []);

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.categoryId === selectedCategory);

  return (
    <div className="pb-12 bg-white">
      {/* Shop Hero Banner */}
      <div className="relative h-[250px] md:h-[350px] overflow-hidden mb-12">
        <img src="https://picsum.photos/1200/400?random=44" className="w-full h-full object-cover" alt="Shop Banner" />
        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-center p-6">
          <h1 className="text-white text-4xl md:text-6xl font-black mb-4 tracking-tighter shadow-sm">CORE COLLECTION</h1>
          <p className="text-gray-200 font-medium max-w-xl text-lg opacity-90">Premium essentials crafted with precision for the modern lifestyle.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        {error && (
          <div className="mb-8 p-6 bg-red-50 rounded-2xl border border-red-100 flex items-center justify-between">
            <div className="flex items-center">
              <i className="fa-solid fa-triangle-exclamation text-red-500 text-xl mr-4"></i>
              <p className="text-red-700 font-bold">{error}</p>
            </div>
            <button onClick={() => window.location.reload()} className="px-6 py-2 bg-red-600 text-white rounded-xl text-sm font-black hover:bg-red-700 transition-all">RETRY</button>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div>
            <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase">The Inventory</h2>
            <p className="text-gray-500 text-sm font-bold uppercase tracking-widest mt-1 opacity-70">Showing {filteredProducts.length} premium pieces</p>
          </div>

          <div className="flex overflow-x-auto no-scrollbar space-x-3 py-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-8 py-3 rounded-xl text-xs font-black tracking-widest transition-all whitespace-nowrap border-2 uppercase ${selectedCategory === cat
                  ? 'bg-black text-white border-black shadow-xl shadow-gray-200 scale-105'
                  : 'bg-white text-gray-400 border-gray-100 hover:border-black hover:text-black'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {[1, 2, 4, 8].map(i => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-100 aspect-[4/5] rounded-2xl mb-4"></div>
                <div className="h-4 bg-gray-100 rounded-full w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-100 rounded-full w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {filteredProducts.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}

            {!loading && filteredProducts.length === 0 && (
              <div className="col-span-full py-32 text-center">
                <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className="fa-solid fa-box-open text-3xl text-gray-300"></i>
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-2 uppercase">Out of Stock</h3>
                <p className="text-gray-500 font-medium">We're currently restocking these items. Check back soon!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopPage;
