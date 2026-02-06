// ═══════════════════════════════════════════════════════════════════════════
// PROFILE PAGE - Production Standalone Version
// ═══════════════════════════════════════════════════════════════════════════

import React from 'react';
import authService from '../../services/auth';

const ProfilePage: React.FC<{ user: any }> = ({ user }) => {
  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <div className="mb-16 flex items-end justify-between">
        <div>
          <span className="text-indigo-600 font-black text-[10px] uppercase tracking-[4px] mb-4 block">Personal Identity</span>
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter uppercase leading-none">Member <br />Account</h1>
        </div>
        <button
          onClick={() => authService.logout()}
          className="bg-white border-2 border-red-100 text-red-500 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[2px] hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-xl shadow-red-50"
        >
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-black text-white rounded-[2.5rem] p-10 flex flex-col items-center text-center shadow-2xl">
            <div className="w-24 h-24 bg-white/10 rounded-[2rem] flex items-center justify-center text-5xl font-black mb-8 border border-white/10">
              {user.name?.[0].toUpperCase() || 'U'}
            </div>
            <h2 className="text-xl font-black uppercase tracking-tight mb-2">{user.name}</h2>
            <p className="text-gray-400 text-xs font-bold font-mono tracking-tighter opacity-80 mb-8">{user.email}</p>
            <div className="w-full pt-8 border-t border-white/10 flex justify-between items-center">
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-1">Status</p>
                <p className="text-[10px] font-black uppercase tracking-widest">Verified {user.role}</p>
              </div>
              <i className="fa-solid fa-shield-check text-indigo-400 text-xl"></i>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border border-gray-100 rounded-[2.5rem] p-10 shadow-xl shadow-gray-50">
            <h3 className="text-sm font-black uppercase tracking-[3px] mb-10 text-gray-900 border-b border-gray-50 pb-6">Account Essentials</h3>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest opacity-60">Legal Full Name</label>
                <input type="text" readOnly value={user.name} className="w-full bg-gray-50 px-6 py-4 rounded-2xl border-none font-black text-xs text-gray-900 uppercase tracking-tighter" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest opacity-60">Verified Identity</label>
                <input type="email" readOnly value={user.email} className="w-full bg-gray-50 px-6 py-4 rounded-2xl border-none font-black text-xs text-gray-900 lowercase tracking-tighter opacity-100" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest opacity-60">Registered Contact</label>
                <input type="tel" placeholder="Not linked" className="w-full bg-white px-6 py-4 rounded-2xl border-2 border-gray-100 font-black text-xs text-gray-900 tracking-tighter focus:border-black transition-all" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest opacity-60">Date of Joining</label>
                <input type="text" readOnly value="February 2026" className="w-full bg-gray-50 px-6 py-4 rounded-2xl border-none font-black text-xs text-gray-900 uppercase tracking-tighter" />
              </div>
            </form>
          </div>

          <div className="flex gap-4">
            <button className="flex-1 bg-gray-50 hover:bg-black hover:text-white transition-all p-8 rounded-[2rem] border border-gray-100 text-left group">
              <i className="fa-solid fa-location-dot text-xl mb-4 text-indigo-600"></i>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Shipping</p>
              <p className="text-xs font-black uppercase tracking-tight text-gray-900 group-hover:text-white">Manage Address</p>
            </button>
            <button className="flex-1 bg-gray-50 hover:bg-black hover:text-white transition-all p-8 rounded-[2rem] border border-gray-100 text-left group">
              <i className="fa-solid fa-bag-shopping text-xl mb-4 text-indigo-600"></i>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Orders</p>
              <p className="text-xs font-black uppercase tracking-tight text-gray-900 group-hover:text-white">Purchase History</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
