// ═══════════════════════════════════════════════════════════════════════════
// HOME PAGE - Production API Implementation
// ═══════════════════════════════════════════════════════════════════════════

import React, { useState, useEffect } from 'react';
import ProductCard from '../../components/ProductCard';
import { api } from '../../services/api';

const HomePage: React.FC = () => {
  const [currentHero, setCurrentHero] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Hero Banners (Hardcoded or could be fetched)
  const heroBanners = [
    { id: '1', imageUrl: 'https://picsum.photos/1200/550?random=1' },
    { id: '2', imageUrl: 'https://picsum.photos/1200/550?random=2' },
    { id: '3', imageUrl: 'https://picsum.photos/1200/550?random=3' },
  ];

  // ─────────────────────────────────────────────────────────────────────────────
  // Data Fetching
  // ─────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes] = await Promise.all([
          api.get('/products?featured=true&limit=4'),
          api.get('/admin/categories')
        ]);

        if (prodRes.success) setFeaturedProducts(prodRes.data as any[]);
        if (catRes.success && catRes.data) setCategories((catRes.data as any[]).slice(0, 5));
      } catch (err) {
        console.error('Home fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHero((prev) => (prev + 1) % heroBanners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  return (
    <div className="space-y-0 bg-white">
      {/* Hero Carousel */}
      <section className="relative h-[400px] md:h-[650px] overflow-hidden">
        {heroBanners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-all duration-[1500ms] ease-in-out transform ${index === currentHero ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`}
          >
            <img src={banner.imageUrl} alt="Promo" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-center p-6">
              <div className="max-w-4xl">
                <span className="inline-block px-4 py-1.5 bg-black text-white text-[10px] font-black uppercase tracking-[4px] mb-8 animate-pulse">Spring Summer 2026</span>
                <h1 className="text-5xl md:text-8xl font-black text-white mb-8 tracking-tighter uppercase leading-[0.9] drop-shadow-2xl">REDEFINING <br />ESSENTIALS</h1>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                  <button className="bg-white text-black px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-[2px] shadow-2xl hover:bg-black hover:text-white transition-all transform hover:-translate-y-1">Explore Collection</button>
                  <button className="bg-transparent border-2 border-white/30 backdrop-blur-md text-white px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-[2px] hover:bg-white/10 transition-all">Our Story</button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {/* Indicators */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex space-x-4 z-10">
          {heroBanners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentHero(i)}
              className={`h-1 rounded-full transition-all duration-700 ${i === currentHero ? 'bg-white w-16' : 'bg-white/20 w-4'}`}
            ></button>
          ))}
        </div>
      </section>

      {/* Scrolling Marquee */}
      <div className="bg-black py-4 border-y border-white/10 relative overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap items-center space-x-20">
          {[1, 2, 3].map(i => (
            <React.Fragment key={i}>
              <span className="text-white font-black text-[10px] uppercase tracking-[3px] flex items-center">
                <i className="fa-solid fa-truck-fast text-indigo-400 mr-4"></i> WORLDWIDE EXPRESS SHIPPING
              </span>
              <span className="text-gray-400 font-black text-[10px] uppercase tracking-[3px] flex items-center">
                <i className="fa-solid fa-star text-white mr-4"></i> 4.9/5 INDEPENDENT RATING
              </span>
              <span className="text-white font-black text-[10px] uppercase tracking-[3px] flex items-center">
                <i className="fa-solid fa-shield-check text-indigo-400 mr-4"></i> 256-BIT SECURE CHECKOUT
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="py-24 space-y-32">
        {/* Dynamic Categories */}
        <section className="max-w-7xl mx-auto px-4 overflow-x-auto no-scrollbar">
          <div className="flex space-x-12 min-w-max pb-4 justify-center">
            {categories.length > 0 ? categories.map((cat) => (
              <div key={cat._id} className="flex flex-col items-center space-y-4 group cursor-pointer">
                <div className="w-24 h-24 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center shadow-sm group-hover:shadow-2xl group-hover:border-black transition-all duration-500 transform group-hover:-translate-y-2 overflow-hidden">
                  <img src={cat.image || `https://picsum.photos/200/200?sig=${cat.name}`} alt={cat.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                </div>
                <span className="text-[10px] font-black text-gray-900 tracking-[2px] uppercase">{cat.name}</span>
              </div>
            )) : (
              ['LIVING', 'WEAR', 'TECH', 'BEAUTY', 'TRAVEL'].map(cat => (
                <div key={cat} className="flex flex-col items-center space-y-4 opacity-20">
                  <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center"></div>
                  <div className="h-2 w-16 bg-gray-100 rounded-full"></div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Featured Products */}
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="text-indigo-600 font-black text-[10px] uppercase tracking-[4px] mb-4 block">Selected Works</span>
              <h2 className="text-5xl font-black text-gray-900 tracking-tighter uppercase">SEASONAL <br />HIGHLIGHTS</h2>
            </div>
            <button onClick={() => window.location.href = '/shop'} className="group bg-black text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[2px] flex items-center">
              View All Pieces
              <i className="fa-solid fa-arrow-right ml-4 group-hover:translate-x-2 transition-transform"></i>
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {featuredProducts.length > 0 ? featuredProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            )) : (
              [1, 2, 3, 4].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-100 aspect-[4/5] rounded-3xl mb-6"></div>
                  <div className="h-4 bg-gray-100 rounded-full w-3/4 mb-3"></div>
                  <div className="h-4 bg-gray-100 rounded-full w-1/2"></div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Promo Section */}
        <section className="max-w-7xl mx-auto px-4">
          <div className="relative rounded-[3rem] overflow-hidden h-[500px] shadow-2xl group">
            <img src="https://picsum.photos/1200/600?random=88" className="w-full h-full object-cover transition-all duration-[2000ms] group-hover:scale-105" alt="Promo" />
            <div className="absolute inset-0 bg-black/50 p-16 flex flex-col justify-center text-center items-center">
              <h3 className="text-white text-5xl md:text-7xl font-black mb-8 leading-[0.9] tracking-tighter uppercase">THE ART <br />OF LIVING</h3>
              <p className="text-gray-200 text-lg mb-10 max-w-xl font-medium">Philosophy of minimalism combined with industrial durability. Explore our core home collection.</p>
              <button className="bg-white text-black px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-[2px] shadow-2xl hover:invert transition-all">Shop Collection</button>
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section className="bg-gray-50 py-24 px-4 border-y border-gray-100">
          <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
            <div className="h-20 w-20 bg-black text-white rounded-full flex items-center justify-center mb-10">
              <i className="fa-solid fa-envelope-open-text text-2xl"></i>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 uppercase tracking-tighter">OAKYA INNER CIRCLE</h2>
            <p className="text-gray-500 font-medium max-w-lg mb-12 text-lg">Join 15,000+ members receiving early access to archival drops and exclusive editorial content.</p>
            <div className="w-full max-w-xl flex flex-col sm:flex-row gap-4">
              <input type="email" placeholder="YOUR EMAIL ADDRESS" className="flex-grow bg-white px-8 py-5 rounded-2xl outline-none shadow-sm border border-gray-100 font-black text-[10px] tracking-widest focus:border-black transition-all" />
              <button className="bg-black text-white px-10 py-5 rounded-2xl font-black text-[10px] tracking-[2px] shadow-xl hover:bg-indigo-600 transition-all uppercase">Subscribe</button>
            </div>
          </div>
        </section>
      </div>

      <style>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-marquee { display: inline-flex; animation: marquee 30s linear infinite; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default HomePage;
