
import React, { useState } from 'react';
import ProductCard from '../../components/ProductCard';
import { Product } from '../../types';

const ShopPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Mock Data
  const categories = ['All', 'Electronics', 'Fashion', 'Home', 'Beauty'];
  
  const products: Product[] = [
    {
      id: 'p1', name: 'Cotton Linen Shirt', description: 'Perfect for summers', categoryId: 'Fashion', 
      originalPrice: 1299, discountedPrice: 999, images: ['https://picsum.photos/400/400?random=10'],
      variants: [{ id: 'v1', size: 'M', color: 'Blue', stock: 10 }], featured: true, reviews: []
    },
    {
      id: 'p2', name: 'Premium Denim Jeans', description: 'Rugged and stylish', categoryId: 'Fashion', 
      originalPrice: 2499, discountedPrice: 1899, images: ['https://picsum.photos/400/400?random=11'],
      variants: [{ id: 'v2', size: '32', color: 'Black', stock: 5 }], featured: true, reviews: []
    },
    {
      id: 'p3', name: 'Noise Cancelling Headphones', description: 'Premium sound', categoryId: 'Electronics', 
      originalPrice: 8999, discountedPrice: 6499, images: ['https://picsum.photos/400/400?random=14'],
      variants: [{ id: 'v5', size: 'OS', color: 'Silver', stock: 3 }], featured: false, reviews: []
    }
  ];

  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(p => p.categoryId === selectedCategory);

  return (
    <div className="pb-12">
      {/* Shop Hero Banner */}
      <div className="relative h-[200px] md:h-[300px] overflow-hidden mb-12">
         <img src="https://picsum.photos/1200/400?random=44" className="w-full h-full object-cover" alt="Shop Banner" />
         <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center p-6">
            <h1 className="text-white text-4xl md:text-6xl font-black mb-4">The Collection</h1>
            <p className="text-gray-200 font-medium max-w-xl">Curated premium essentials designed for longevity and timeless style.</p>
         </div>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Explore Gear</h2>
            <p className="text-gray-500 text-sm font-medium">Showing {filteredProducts.length} high-quality items</p>
          </div>
          <div className="flex overflow-x-auto no-scrollbar space-x-3 py-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-8 py-3 rounded-xl text-sm font-bold transition whitespace-nowrap border-2 ${
                  selectedCategory === cat 
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100' 
                  : 'bg-white text-gray-500 border-gray-100 hover:border-indigo-600 hover:text-indigo-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
          {filteredProducts.length === 0 && (
            <div className="col-span-full py-20 text-center text-gray-400">
               <i className="fa-solid fa-box-open text-5xl mb-4"></i>
               <p className="text-lg font-bold">No products found in this category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
