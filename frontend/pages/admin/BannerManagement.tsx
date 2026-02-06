
import React, { useState } from 'react';
import { Banner } from '../../types';

const BannerManagement: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([
    { id: '1', imageUrl: 'https://picsum.photos/1200/400?random=1', link: '/shop', type: 'hero' },
    { id: '2', imageUrl: 'https://picsum.photos/1200/400?random=2', link: '/shop', type: 'hero' },
    { id: '3', imageUrl: 'https://picsum.photos/1200/400?random=50', link: '/shop', type: 'shop-hero' },
    { id: '4', imageUrl: '', link: '#', type: 'scrolling', text: 'Free Shipping on all orders above ₹999!' },
    { id: '5', imageUrl: 'https://picsum.photos/1200/300?random=60', link: '/shop', type: 'footer-above' },
  ]);

  const [activeTab, setActiveTab] = useState<Banner['type']>('hero');

  const handleDelete = (id: string) => {
    if (window.confirm('Remove this banner from the storefront?')) {
      setBanners(banners.filter(b => b.id !== id));
    }
  };

  const handleAdd = () => {
    const text = activeTab === 'scrolling' ? window.prompt('Enter scrolling text:') : null;
    const link = window.prompt('Enter redirect link (e.g. /shop):', '/shop');
    
    const newBanner: Banner = {
      id: Date.now().toString(),
      imageUrl: activeTab === 'scrolling' ? '' : `https://picsum.photos/1200/400?random=${Math.floor(Math.random() * 100)}`,
      link: link || '/shop',
      type: activeTab,
      text: text || undefined
    };
    
    setBanners([...banners, newBanner]);
  };

  const filteredBanners = banners.filter(b => b.type === activeTab);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banner Management</h1>
          <p className="text-sm text-gray-500">Manage promotional visuals across the platform</p>
        </div>
        <button 
          onClick={handleAdd}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg shadow-indigo-100"
        >
          {activeTab === 'scrolling' ? '+ Add Text Banner' : '+ Add Image Banner'}
        </button>
      </div>

      <div className="flex space-x-2 mb-8 border-b border-gray-200">
        {[
          { id: 'hero', label: 'Home Hero' },
          { id: 'shop-hero', label: 'Shop Hero' },
          { id: 'scrolling', label: 'Scrolling Marquee' },
          { id: 'footer-above', label: 'Footer Above' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-6 py-3 text-sm font-bold transition-all border-b-2 ${
              activeTab === tab.id 
              ? 'border-indigo-600 text-indigo-600' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredBanners.map((banner) => (
          <div key={banner.id} className="relative group rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-gray-50">
            {banner.type === 'scrolling' ? (
              <div className="h-24 flex items-center justify-center p-6 bg-indigo-900 text-white font-bold text-center">
                "{banner.text}"
              </div>
            ) : (
              <img src={banner.imageUrl} className="w-full h-48 object-cover" alt="Banner Preview" />
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center space-x-4">
              <button className="p-3 bg-white rounded-full text-indigo-600 hover:scale-110 transition"><i className="fa-solid fa-pen"></i></button>
              <button 
                onClick={() => handleDelete(banner.id)}
                className="p-3 bg-white rounded-full text-red-500 hover:scale-110 transition"
              >
                <i className="fa-solid fa-trash"></i>
              </button>
            </div>
            <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-lg text-[10px] font-bold text-gray-500 truncate">
              Link: {banner.link}
            </div>
          </div>
        ))}
        {filteredBanners.length === 0 && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl text-gray-400">
            <i className="fa-solid fa-images text-4xl mb-2"></i>
            <p>No banners active in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BannerManagement;
