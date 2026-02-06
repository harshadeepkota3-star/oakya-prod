
import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const discountPercent = Math.round(((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100);
  const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Check out this ${product.name} on Oakya!`,
        url: window.location.origin + '/#/product/' + product.id,
      });
    } else {
      navigator.clipboard.writeText(window.location.origin + '/#/product/' + product.id);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden relative border border-gray-100">
      <Link to={`/product/${product.id}`} className="block">
        <div className="aspect-square relative overflow-hidden bg-gray-100">
          <img 
            src={product.images[0] || 'https://picsum.photos/400/400'} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          {discountPercent > 0 && (
            <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              {discountPercent}% OFF
            </div>
          )}
          <button 
            onClick={handleShare}
            className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm p-2 rounded-full text-gray-700 hover:text-indigo-600 transition"
          >
            <i className="fa-solid fa-share-nodes"></i>
          </button>
        </div>
        
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-900 truncate mb-1">{product.name}</h3>
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-lg font-bold text-gray-900">₹{product.discountedPrice}</span>
            {product.originalPrice > product.discountedPrice && (
              <span className="text-sm text-gray-400 line-through">₹{product.originalPrice}</span>
            )}
          </div>
          
          <div className="flex items-center mb-4">
            <span className={`h-2 w-2 rounded-full mr-2 ${totalStock > 0 ? 'bg-green-500' : 'bg-red-500'}`}></span>
            <span className="text-xs text-gray-500">
              {totalStock > 0 ? `${totalStock} in stock` : 'Out of stock'}
            </span>
          </div>

          <button className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center justify-center space-x-2">
            <i className="fa-solid fa-bolt text-sm"></i>
            <span>Buy Now</span>
          </button>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
