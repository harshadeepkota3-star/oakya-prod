
import React, { useState, useEffect } from 'react';
import ProductCard from '../../components/ProductCard';
import { Product, Banner } from '../../types';

const HomePage: React.FC = () => {
  const [currentHero, setCurrentHero] = useState(0);
  
  // Mock Data
  const heroBanners: Banner[] = [
    { id: '1', imageUrl: 'https://picsum.photos/1200/400?random=1', link: '/shop', type: 'hero' },
    { id: '2', imageUrl: 'https://picsum.photos/1200/400?random=2', link: '/shop', type: 'hero' },
    { id: '3', imageUrl: 'https://picsum.photos/1200/400?random=3', link: '/shop', type: 'hero' },
  ];

  const featuredProducts: Product[] = [
    {
      id: 'p1', name: 'Cotton Linen Shirt', description: 'Perfect for summers', categoryId: 'cat1', 
      originalPrice: 1299, discountedPrice: 999, images: ['https://picsum.photos/400/400?random=10'],
      variants: [{ id: 'v1', size: 'M', color: 'Blue', stock: 10 }], featured: true, reviews: []
    },
    {
      id: 'p2', name: 'Premium Denim Jeans', description: 'Rugged and stylish', categoryId: 'cat1', 
      originalPrice: 2499, discountedPrice: 1899, images: ['https://picsum.photos/400/400?random=11'],
      variants: [{ id: 'v2', size: '32', color: 'Black', stock: 5 }], featured: true, reviews: []
    },
    {
      id: 'p3', name: 'Leather Messenger Bag', description: 'Professional look', categoryId: 'cat2', 
      originalPrice: 3999, discountedPrice: 2999, images: ['https://picsum.photos/400/400?random=12'],
      variants: [{ id: 'v3', size: 'Standard', color: 'Brown', stock: 2 }], featured: true, reviews: []
    },
    {
      id: 'p4', name: 'Wireless Headphones', description: 'Pure sound experience', categoryId: 'cat3', 
      originalPrice: 4999, discountedPrice: 3499, images: ['https://picsum.photos/400/400?random=13'],
      variants: [{ id: 'v4', size: 'OneSize', color: 'White', stock: 0 }], featured: true, reviews: []
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHero((prev) => (prev + 1) % heroBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  return (
    <div className="space-y-0">
      {/* Hero Carousel */}
      <section className="relative h-[300px] md:h-[550px] overflow-hidden">
        {heroBanners.map((banner, index) => (
          <div 
            key={banner.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${index === currentHero ? 'opacity-100' : 'opacity-0'}`}
          >
            <img src={banner.imageUrl} alt="Promo" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <div className="text-center text-white px-4 max-w-4xl">
                <span className="inline-block px-3 py-1 bg-indigo-600 rounded text-xs font-bold uppercase tracking-widest mb-4 animate-bounce">Exclusive Launch</span>
                <h1 className="text-4xl md:text-7xl font-black mb-6 drop-shadow-2xl leading-tight">Elevate Your Everyday Style</h1>
                <p className="text-lg md:text-2xl mb-8 font-medium opacity-90">Premium Craftsmanship. Timeless Designs.</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button className="bg-white text-indigo-900 px-10 py-4 rounded-xl font-bold shadow-2xl hover:bg-indigo-50 transition transform hover:-translate-y-1">Explore Shop</button>
                  <button className="bg-transparent border-2 border-white text-white px-10 py-4 rounded-xl font-bold hover:bg-white/10 transition">Learn More</button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {/* Indicators */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex space-x-3 z-10">
          {heroBanners.map((_, i) => (
            <button 
              key={i} 
              onClick={() => setCurrentHero(i)}
              className={`h-1.5 rounded-full transition-all duration-500 ${i === currentHero ? 'bg-white w-12' : 'bg-white/30 w-3 hover:bg-white/50'}`}
            ></button>
          ))}
        </div>
      </section>

      {/* Scrolling Marquee Offer Bar */}
      <div className="bg-indigo-950 py-4 border-y border-white/5 relative overflow-hidden group">
        <div className="flex animate-marquee whitespace-nowrap items-center space-x-12">
          {[1,2,3,4].map(i => (
            <div key={i} className="flex items-center space-x-12">
               <span className="text-white font-black text-sm uppercase tracking-widest flex items-center">
                 <i className="fa-solid fa-truck-fast text-indigo-400 mr-3"></i> FREE SHIPPING ON ORDERS ABOVE ₹999
               </span>
               <span className="text-indigo-300 font-bold text-sm uppercase tracking-widest flex items-center">
                 <i className="fa-solid fa-star text-yellow-400 mr-3"></i> 4.9/5 RATED BY 10k+ CUSTOMERS
               </span>
               <span className="text-white font-black text-sm uppercase tracking-widest flex items-center">
                 <i className="fa-solid fa-shield-check text-green-400 mr-3"></i> 100% SECURE OAKYA PAYMENTS
               </span>
               <span className="text-indigo-300 font-bold text-sm uppercase tracking-widest flex items-center">
                 <i className="fa-solid fa-rotate-left text-orange-400 mr-3"></i> EASY 7-DAY RETURNS
               </span>
            </div>
          ))}
        </div>
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-marquee {
            display: inline-flex;
            animation: marquee 30s linear infinite;
          }
        `}</style>
      </div>

      <div className="py-16 space-y-20">
        {/* Categories Fast Links */}
        <section className="max-w-7xl mx-auto px-4 overflow-x-auto no-scrollbar">
          <div className="flex space-x-8 min-w-max pb-4 justify-center">
            {['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports'].map((cat) => (
              <div key={cat} className="flex flex-col items-center space-y-3 group cursor-pointer">
                <div className="w-20 h-20 rounded-2xl bg-white border border-gray-100 flex items-center justify-center shadow-sm group-hover:shadow-xl group-hover:border-indigo-100 transition-all duration-300 transform group-hover:-translate-y-2">
                  <i className={`fa-solid fa-${cat.toLowerCase() === 'fashion' ? 'shirt' : 'laptop'} text-indigo-600 text-2xl`}></i>
                </div>
                <span className="text-sm font-bold text-gray-800 tracking-tight">{cat}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Products */}
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-indigo-600 font-black text-[10px] uppercase tracking-widest mb-2 block">Curated Selection</span>
              <h2 className="text-4xl font-black text-gray-900">Featured Collections</h2>
            </div>
            <a href="/#/shop" className="group text-indigo-600 font-bold text-sm flex items-center">
              Browse Full Catalog 
              <i className="fa-solid fa-arrow-right ml-2 group-hover:translate-x-2 transition-transform"></i>
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {/* Middle Promo Banner */}
        <section className="max-w-7xl mx-auto px-4">
           <div className="relative rounded-[2rem] overflow-hidden h-[400px] shadow-2xl group">
             <img src="https://picsum.photos/1200/500?random=88" className="w-full h-full object-cover transition duration-1000 group-hover:scale-110" alt="Promo" />
             <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent p-12 flex flex-col justify-center">
               <div className="max-w-md">
                 <h3 className="text-white text-5xl font-black mb-6 leading-tight">Your Home, <br/><span className="text-indigo-400">Perfectly Curated.</span></h3>
                 <p className="text-gray-300 text-lg mb-8">Discover our new Home & Living collection with 30% discount for early birds.</p>
                 <button className="bg-white text-indigo-900 px-10 py-4 rounded-xl font-bold shadow-xl">Shop Collection</button>
               </div>
             </div>
           </div>
        </section>

        {/* Offer Grid */}
        <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="relative rounded-3xl overflow-hidden h-[250px] bg-indigo-900 group shadow-lg">
            <img src="https://picsum.photos/800/400?random=20" alt="Offer" className="w-full h-full object-cover opacity-50 group-hover:scale-105 transition duration-700" />
            <div className="absolute inset-0 p-10 flex flex-col justify-center">
              <span className="text-indigo-300 font-black uppercase tracking-widest text-[10px] mb-3">Limited Edition</span>
              <h3 className="text-white text-4xl font-black mb-6 leading-tight">Gadgets <br/>Under ₹999</h3>
              <button className="w-fit bg-white text-indigo-900 px-8 py-2.5 rounded-xl font-bold hover:bg-indigo-50">Grab Yours</button>
            </div>
          </div>
          <div className="relative rounded-3xl overflow-hidden h-[250px] bg-orange-900 group shadow-lg">
            <img src="https://picsum.photos/800/400?random=21" alt="Offer" className="w-full h-full object-cover opacity-50 group-hover:scale-105 transition duration-700" />
            <div className="absolute inset-0 p-10 flex flex-col justify-center">
              <span className="text-orange-300 font-black uppercase tracking-widest text-[10px] mb-3">Fresh Arrival</span>
              <h3 className="text-white text-4xl font-black mb-6 leading-tight">Traditional <br/>Festive Wear</h3>
              <button className="w-fit bg-white text-orange-900 px-8 py-2.5 rounded-xl font-bold hover:bg-orange-50">Shop Festive</button>
            </div>
          </div>
        </section>

        {/* Footer-above Last Banner */}
        <section className="bg-indigo-600 py-16 px-4">
           <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="text-center md:text-left">
                <h2 className="text-3xl md:text-4xl font-black text-white mb-2">Subscribe to Excellence</h2>
                <p className="text-indigo-100">Get early access to drops and exclusive members-only pricing.</p>
              </div>
              <div className="w-full max-w-md flex flex-col sm:flex-row gap-4">
                <input type="email" placeholder="Enter your email" className="flex-grow px-6 py-4 rounded-xl outline-none shadow-inner" />
                <button className="bg-indigo-900 text-white px-8 py-4 rounded-xl font-bold shadow-xl hover:bg-indigo-950">Join Club</button>
              </div>
           </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
