// ═══════════════════════════════════════════════════════════════════════════
// PRODUCT CARD COMPONENT - Production Standalone Version
// ═══════════════════════════════════════════════════════════════════════════

import React from 'react';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: any;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  // Handle MongoDB vs Firebase ID differences
  const id = product._id || product.id;
  const originalPrice = product.originalPrice || 0;
  const discountedPrice = product.discountedPrice || originalPrice;

  const discountPercent = originalPrice > discountedPrice
    ? Math.round(((originalPrice - discountedPrice) / originalPrice) * 100)
    : 0;

  const totalStock = product.variants ? product.variants.reduce((acc: number, v: any) => acc + (v.stock || 0), 0) : 0;

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Check out this ${product.name} on Oakya!`,
        url: window.location.origin + '/product/' + id,
      });
    } else {
      navigator.clipboard.writeText(window.location.origin + '/product/' + id);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden relative border border-gray-100 flex flex-col h-full transform hover:-translate-y-1">
      <Link to={`/product/${id}`} className="block flex-grow">
        <div className="aspect-[4/5] relative overflow-hidden bg-gray-50">
          <img
            src={product.images && product.images[0] ? product.images[0] : 'https://picsum.photos/400/500'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          {discountPercent > 0 && (
            <div className="absolute top-4 left-4 bg-black text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-tighter">
              {discountPercent}% OFF
            </div>
          )}
          <button
            onClick={handleShare}
            className="absolute top-4 right-4 bg-white/90 backdrop-blur-md h-10 w-10 flex items-center justify-center rounded-full text-gray-900 hover:bg-black hover:text-white shadow-xl shadow-gray-200 transition-all duration-300"
          >
            <i className="fa-solid fa-share-nodes text-xs"></i>
          </button>
        </div>

        <div className="p-5 flex flex-col items-center text-center">
          <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2 opacity-80">{product.categoryId || 'Essentials'}</p>
          <h3 className="text-sm font-black text-gray-900 truncate w-full mb-3 uppercase tracking-tight">{product.name}</h3>

          <div className="flex items-center space-x-3 mb-4">
            <span className="text-lg font-black text-gray-900">₹{discountedPrice}</span>
            {originalPrice > discountedPrice && (
              <span className="text-xs text-gray-400 line-through font-medium">₹{originalPrice}</span>
            )}
          </div>

          <div className="flex items-center mb-6">
            <span className={`h-1.5 w-1.5 rounded-full mr-2 ${totalStock > 0 ? 'bg-green-500 shadow-sm shadow-green-100' : 'bg-red-500 shadow-sm shadow-red-100'}`}></span>
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">
              {totalStock > 0 ? `${totalStock} in stock` : 'Out of stock'}
            </span>
          </div>

          <button className="w-full bg-black text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-[2px] hover:bg-indigo-600 shadow-xl shadow-gray-100 transition-all duration-300 flex items-center justify-center space-x-2">
            <i className="fa-solid fa-cart-shopping text-xs"></i>
            <span>View Details</span>
          </button>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
