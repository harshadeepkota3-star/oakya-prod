// ═══════════════════════════════════════════════════════════════════════════
// PRODUCT DETAIL PAGE - Production API Version
// ═══════════════════════════════════════════════════════════════════════════

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');

  // ─────────────────────────────────────────────────────────────────────────────
  // Fetch Data
  // ─────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;
      try {
        setLoading(true);
        const res = await api.get(`/products/${productId}`);
        if (res.success && res.data) {
          const data = res.data as any;
          setProduct(data);
          // Set defaults
          if (data.variants?.length > 0) {
            setSelectedSize(data.variants[0].size);
            setSelectedColor(data.variants[0].color);
          }
        } else {
          setError('Product not found or has been removed.');
        }
      } catch (err) {
        setError('Connection failed. Please check your internet.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const activeVariant = product?.variants?.find((v: any) => v.size === selectedSize && v.color === selectedColor);
  const stockInfo = activeVariant ? activeVariant.stock : 0;

  const handleAddToCart = () => {
    // Implement cart logic later
    alert('Added to cart!');
  };

  const handleBuyNow = () => {
    navigate('/checkout', { state: { productId, size: selectedSize, color: selectedColor } });
  };

  const handleShare = (method: 'native' | 'whatsapp' | 'copy') => {
    const url = window.location.href;
    const text = `Check out this ${product?.name} on Oakya!`;

    if (method === 'native' && navigator.share) {
      navigator.share({ title: product.name, text, url });
    } else if (method === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`);
    } else {
      navigator.clipboard.writeText(url);
      alert('Link copied!');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
    </div>
  );

  if (error || !product) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-black uppercase mb-4 text-gray-900">{error || 'Something went wrong'}</h2>
      <button onClick={() => navigate('/shop')} className="bg-black text-white px-8 py-3 rounded-full font-black uppercase text-xs tracking-widest">Return to Shop</button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        {/* Gallery */}
        <div className="space-y-6">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-gray-50 border border-gray-100 shadow-2xl shadow-gray-100">
            <img src={product.images?.[selectedImage] || 'https://picsum.photos/600/800'} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex space-x-4 overflow-x-auto pb-2 no-scrollbar">
            {product.images?.map((img: string, i: number) => (
              <button
                key={i}
                onClick={() => setSelectedImage(i)}
                className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all ${selectedImage === i ? 'border-black scale-105' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={img} alt="Thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="mb-8">
            <nav className="text-[10px] font-black uppercase tracking-[3px] text-indigo-600 mb-4 opacity-80">{product.categoryId || 'Essentials Collection'}</nav>
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tighter uppercase leading-tight">{product.name}</h1>
            <div className="flex items-center space-x-6">
              <div className="flex items-center text-yellow-400 text-sm">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className={`fa-solid fa-star ${i < 4 ? '' : 'text-gray-200'}`}></i>
                ))}
              </div>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Brand Verified Product</span>
            </div>
          </div>

          <div className="flex items-center space-x-6 mb-10">
            <span className="text-5xl font-black text-gray-900 tracking-tighter">₹{product.discountedPrice || product.originalPrice}</span>
            {product.discountedPrice && product.discountedPrice < product.originalPrice && (
              <>
                <span className="text-2xl text-gray-400 line-through font-medium opacity-60">₹{product.originalPrice}</span>
                <span className="bg-black text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter">
                  {Math.round(((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100)}% OFF
                </span>
              </>
            )}
          </div>

          <p className="text-gray-500 font-medium text-lg leading-relaxed mb-10 opacity-90">{product.description}</p>

          <div className="space-y-10 mb-12">
            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest">Select Size</h3>
                <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-3">
                {Array.from(new Set(product.variants?.map((v: any) => v.size))).map((s: any) => {
                  const available = product.variants.some((v: any) => v.size === s && v.stock > 0);
                  return (
                    <button
                      key={s}
                      disabled={!available}
                      onClick={() => setSelectedSize(s)}
                      className={`h-14 w-20 flex items-center justify-center rounded-2xl border-2 font-black text-sm uppercase transition-all ${selectedSize === s ? 'border-black bg-black text-white scale-105 shadow-xl shadow-gray-200' :
                        !available ? 'border-gray-50 bg-gray-50 text-gray-300 cursor-not-allowed opacity-40' : 'border-gray-100 hover:border-black text-gray-900'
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
              <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4">Select Color</h3>
              <div className="flex gap-6">
                {Array.from(new Set(product.variants?.map((v: any) => v.color))).map((c: any) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`flex flex-col items-center space-y-2 group`}
                  >
                    <div className={`w-14 h-14 rounded-full border-2 p-1 transition-all flex items-center justify-center ${selectedColor === c ? 'border-black scale-110' : 'border-transparent'}`}>
                      <div className="w-full h-full rounded-full border border-gray-100 shadow-inner" style={{ backgroundColor: c.toLowerCase() }}></div>
                    </div>
                    <span className={`text-[9px] font-black uppercase tracking-widest transition-opacity ${selectedColor === c ? 'opacity-100' : 'opacity-40 group-hover:opacity-80'}`}>{c}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Stock & Actions */}
          <div className="mt-auto space-y-6">
            <div className="flex items-center mb-6">
              <div className={`h-2.5 w-2.5 rounded-full mr-4 ${stockInfo > 0 ? 'bg-green-500 shadow-lg shadow-green-100' : 'bg-red-500 shadow-lg shadow-red-100'}`}></div>
              <span className={`text-[10px] font-black uppercase tracking-[2px] ${stockInfo > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stockInfo > 0 ? `${stockInfo} Units Ready for Dispatch` : 'Currently Out of Stock'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <button
                onClick={handleAddToCart}
                disabled={stockInfo === 0}
                className={`h-16 rounded-2xl font-black text-xs uppercase tracking-[2px] flex items-center justify-center space-x-3 transition-all border-2 ${stockInfo > 0 ? 'border-black text-black hover:bg-black hover:text-white' : 'border-gray-100 text-gray-300 cursor-not-allowed'
                  }`}
              >
                <i className="fa-solid fa-cart-shopping text-base"></i>
                <span>Add to Cart</span>
              </button>
              <button
                onClick={handleBuyNow}
                disabled={stockInfo === 0}
                className={`h-16 rounded-2xl font-black text-xs uppercase tracking-[2px] flex items-center justify-center space-x-3 transition-all ${stockInfo > 0 ? 'bg-black text-white hover:bg-indigo-600 shadow-2xl shadow-indigo-100' : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  }`}
              >
                <i className="fa-solid fa-bolt text-base"></i>
                <span>Instant Checkout</span>
              </button>
            </div>

            {/* Share */}
            <div className="pt-10 flex items-center space-x-6">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Share to Social</span>
              <div className="flex space-x-2">
                <button onClick={() => handleShare('whatsapp')} className="h-10 w-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-all text-gray-900"><i className="fa-brands fa-whatsapp"></i></button>
                <button onClick={() => handleShare('copy')} className="h-10 w-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-all text-gray-900"><i className="fa-solid fa-link text-xs"></i></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
