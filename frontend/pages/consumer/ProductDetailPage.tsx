
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Product, Variant } from '../../types';

const ProductDetailPage: React.FC = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  
  // Mock Data
  const product: Product = {
    id: productId || 'p1',
    name: 'Cotton Linen Shirt - Limited Edition',
    description: 'A breathable, lightweight shirt crafted from high-quality cotton-linen blend. Perfect for casual summer outings or semi-formal office wear.',
    categoryId: 'cat1',
    originalPrice: 1599,
    discountedPrice: 1199,
    images: [
      'https://picsum.photos/600/600?random=100',
      'https://picsum.photos/600/600?random=101',
      'https://picsum.photos/600/600?random=102',
    ],
    variants: [
      { id: 'v1', size: 'S', color: 'White', stock: 5 },
      { id: 'v2', size: 'M', color: 'White', stock: 12 },
      { id: 'v3', size: 'L', color: 'White', stock: 0 },
      { id: 'v4', size: 'M', color: 'Blue', stock: 8 },
    ],
    featured: true,
    reviews: [
      { id: 'r1', userId: 'u1', userName: 'Anjali R.', rating: 5, comment: 'Amazing quality! The fabric is very soft.', date: '2024-01-15' },
      { id: 'r2', userId: 'u2', userName: 'Rahul K.', rating: 4, comment: 'Good fit, but shipping took 4 days.', date: '2024-02-10' },
    ]
  };

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('White');

  const activeVariant = product.variants.find(v => v.size === selectedSize && v.color === selectedColor);
  const stockInfo = activeVariant ? activeVariant.stock : 0;

  const handleAddToCart = () => {
    alert('Added to cart!');
  };

  const handleBuyNow = () => {
    navigate('/checkout');
  };

  const handleShare = (method: 'native' | 'whatsapp' | 'copy') => {
    const url = window.location.href;
    const text = `Check out this ${product.name} on Oakya!`;

    if (method === 'native' && navigator.share) {
      navigator.share({ title: product.name, text, url });
    } else if (method === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`);
    } else {
      navigator.clipboard.writeText(url);
      alert('Link copied!');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
            <img src={product.images[selectedImage]} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {product.images.map((img, i) => (
              <button 
                key={i} 
                onClick={() => setSelectedImage(i)}
                className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${selectedImage === i ? 'border-indigo-600' : 'border-transparent'}`}
              >
                <img src={img} alt="Thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <nav className="text-xs text-gray-500 mb-2">Shop / Men / Shirts</nav>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className={`fa-solid fa-star ${i < 4 ? 'text-yellow-400' : 'text-gray-300'}`}></i>
                ))}
                <span className="ml-2 text-sm text-gray-500 font-medium">(24 Reviews)</span>
              </div>
            </div>
          </div>

          <div className="flex items-baseline space-x-4">
            <span className="text-4xl font-bold text-gray-900">₹{product.discountedPrice}</span>
            <span className="text-xl text-gray-400 line-through">₹{product.originalPrice}</span>
            <span className="text-lg text-green-600 font-bold">{Math.round(((product.originalPrice - product.discountedPrice)/product.originalPrice)*100)}% OFF</span>
          </div>

          <hr className="border-gray-100" />

          {/* Size Selector */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-3">Select Size</h3>
            <div className="flex flex-wrap gap-2">
              {['S', 'M', 'L', 'XL'].map((s) => {
                const available = product.variants.some(v => v.size === s && v.stock > 0);
                return (
                  <button 
                    key={s}
                    disabled={!available}
                    onClick={() => setSelectedSize(s)}
                    className={`px-6 py-2 rounded-lg border-2 font-medium transition ${
                      selectedSize === s ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 
                      !available ? 'border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed' : 'border-gray-200 hover:border-indigo-600'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Selector */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-3">Select Color</h3>
            <div className="flex gap-4">
              {['White', 'Blue', 'Black'].map((c) => (
                <button 
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`flex flex-col items-center space-y-1 ${selectedColor === c ? 'text-indigo-600' : 'text-gray-500'}`}
                >
                  <div className={`w-10 h-10 rounded-full border-2 p-0.5 transition ${selectedColor === c ? 'border-indigo-600' : 'border-transparent'}`}>
                    <div className="w-full h-full rounded-full border border-gray-200" style={{ backgroundColor: c.toLowerCase() }}></div>
                  </div>
                  <span className="text-[10px] font-bold uppercase">{c}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Stock Indicator */}
          <div className="flex items-center py-2 px-4 bg-gray-50 rounded-lg inline-block">
            <span className={`h-2.5 w-2.5 rounded-full mr-3 animate-pulse ${stockInfo > 0 ? 'bg-green-500' : 'bg-red-500'}`}></span>
            <span className={`text-sm font-semibold ${stockInfo > 0 ? 'text-green-700' : 'text-red-700'}`}>
              {stockInfo > 0 ? `${stockInfo} units available` : 'Currently out of stock'}
            </span>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
              onClick={handleAddToCart}
              disabled={stockInfo === 0}
              className={`py-4 rounded-xl font-bold flex items-center justify-center space-x-2 transition border-2 ${
                stockInfo > 0 ? 'border-indigo-600 text-indigo-600 hover:bg-indigo-50' : 'border-gray-200 text-gray-300 cursor-not-allowed'
              }`}
            >
              <i className="fa-solid fa-cart-plus"></i>
              <span>Add to Cart</span>
            </button>
            <button 
              onClick={handleBuyNow}
              disabled={stockInfo === 0}
              className={`py-4 rounded-xl font-bold flex items-center justify-center space-x-2 transition ${
                stockInfo > 0 ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <i className="fa-solid fa-bolt"></i>
              <span>Buy Now</span>
            </button>
          </div>

          {/* Share */}
          <div className="pt-4 border-t border-gray-100">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Share Product</h3>
            <div className="flex space-x-4">
              <button onClick={() => handleShare('native')} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition">
                <i className="fa-solid fa-share-nodes text-gray-600"></i>
              </button>
              <button onClick={() => handleShare('whatsapp')} className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center hover:bg-green-200 transition">
                <i className="fa-brands fa-whatsapp text-green-600 text-lg"></i>
              </button>
              <button onClick={() => handleShare('copy')} className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center hover:bg-indigo-200 transition">
                <i className="fa-solid fa-link text-indigo-600 text-sm"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Customer Reviews</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {product.reviews.map((r) => (
            <div key={r.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-indigo-100 text-indigo-600 flex items-center justify-center rounded-full font-bold">
                    {r.userName[0]}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{r.userName}</h4>
                    <p className="text-xs text-gray-400">{r.date}</p>
                  </div>
                </div>
                <div className="flex text-yellow-400 text-xs">
                  {[...Array(5)].map((_, i) => (
                    <i key={i} className={`fa-solid fa-star ${i < r.rating ? '' : 'text-gray-200'}`}></i>
                  ))}
                </div>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">{r.comment}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProductDetailPage;
