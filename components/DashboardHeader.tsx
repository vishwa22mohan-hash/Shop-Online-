
import React from 'react';
import { User } from '../types';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  onSwitchRole: () => void;
  currency: 'USD' | 'INR';
  onCurrencyChange: (c: 'USD' | 'INR') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onVoiceSearch: () => void;
  isListening: boolean;
  deliveryAddress: string;
  onLocationClick: () => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export const DashboardHeader: React.FC<HeaderProps> = ({ 
  user, 
  onLogout, 
  onSwitchRole,
  currency, 
  onCurrencyChange,
  searchQuery,
  setSearchQuery,
  onVoiceSearch,
  isListening,
  deliveryAddress,
  onLocationClick,
  selectedCategory,
  onCategoryChange
}) => {
  const categories = [
    { icon: '📦', label: 'All', value: 'All' },
    { icon: '🥚', label: 'Dairy', value: 'Dairy' },
    { icon: '🥦', label: 'Vegetables', value: 'Vegetables' },
    { icon: '🍎', label: 'Fruits', value: 'Fruits' },
    { icon: '🍞', label: 'Bakery', value: 'Bakery' },
    { icon: '🍚', label: 'Staples', value: 'Staples' },
    { icon: '🍿', label: 'Snacks', value: 'Snacks' },
    { icon: '🧹', label: 'Cleaning', value: 'Cleaning' },
  ];

  const isShopkeeper = user.role === 'shopkeeper';

  return (
    <div className="flex flex-col w-full bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)] border-b border-gray-100">
      {/* Primary Brand Bar */}
      <header className={`px-5 pt-5 ${isShopkeeper ? 'pb-5' : 'pb-3'} flex flex-col gap-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-brand-blue p-2.5 rounded-2xl shadow-lg shadow-blue-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/></svg>
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-black italic tracking-tighter text-gray-900 uppercase leading-none">
                Shop<span className="text-brand-blue">Voice</span>
              </h1>
              <div className="flex items-center gap-1.5 mt-1">
                <span className={`text-[8px] font-black px-2 py-0.5 rounded-md bg-gray-900 text-white uppercase tracking-widest`}>
                  {user.role}
                </span>
                <span className="text-[8px] font-extrabold text-brand-blue tracking-[0.05em] uppercase">
                  {isShopkeeper ? 'Management' : 'Consumer App'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2.5">
             <button 
               onClick={onSwitchRole} 
               title="Switch User Role"
               className="bg-blue-50 text-brand-blue p-3 hover:bg-brand-blue hover:text-white rounded-2xl transition-all border border-blue-100 active:scale-90 shadow-sm"
             >
                {isShopkeeper ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
                )}
             </button>

             <button 
               onClick={onLogout} 
               className="bg-red-50 text-red-600 p-3 hover:bg-red-600 hover:text-white rounded-2xl transition-all border border-red-100 active:scale-90 shadow-sm"
             >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
             </button>
          </div>
        </div>

        {!isShopkeeper && (
          <div className="relative flex items-center group mb-1">
            <div className="absolute left-4 z-10">
               <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>
            <input 
              type="text" 
              placeholder="Search items by voice or text..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-100 rounded-[1.5rem] py-4.5 pl-12 pr-28 text-sm text-gray-900 border-2 border-transparent focus:border-brand-blue focus:bg-white focus:shadow-xl transition-all focus:outline-none placeholder:text-gray-400 font-bold"
            />
            <div className="absolute right-2 flex items-center gap-2">
               <button onClick={onVoiceSearch} className={`p-2.5 rounded-full transition-all ${isListening ? 'bg-red-500 text-white shadow-xl pulse-animation' : 'text-brand-blue bg-blue-100 hover:bg-brand-blue hover:text-white'}`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/></svg>
               </button>
               <button className="text-gray-500 p-2.5 hover:bg-gray-200 rounded-full transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
               </button>
            </div>
          </div>
        )}
      </header>

      {/* Contextual Context Bar - ONLY CUSTOMER */}
      {!isShopkeeper && (
        <div className="flex flex-col">
          <div className="bg-brand-blue px-5 py-3.5 flex items-center justify-between text-white shadow-inner">
            <button onClick={onLocationClick} className="flex items-center gap-2.5 text-[11px] font-black group">
              <div className="bg-white/20 p-1.5 rounded-lg backdrop-blur-md">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
              </div>
              <div className="flex flex-col items-start leading-none">
                <span className="uppercase opacity-70 text-[8px] tracking-widest mb-0.5">Ship To</span>
                <span className="truncate max-w-[180px] font-black">{deliveryAddress}</span>
              </div>
            </button>
            <div className="h-6 w-px bg-white/20"></div>
            <button className="text-[10px] font-black uppercase tracking-widest border border-white/30 px-3 py-1.5 rounded-xl hover:bg-white/10 transition-colors">Change</button>
          </div>

          {/* Scrollable Categories Reel */}
          <div className="bg-white px-3 py-4 flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-gray-100">
            {categories.map((cat, i) => (
              <div 
                key={i} 
                onClick={() => onCategoryChange(cat.value)}
                className="flex flex-col items-center gap-2 shrink-0 min-w-[65px] cursor-pointer group"
              >
                 <div className={`w-14 h-14 rounded-[1.5rem] flex items-center justify-center text-2xl shadow-sm border transition-all duration-300 transform ${selectedCategory === cat.value ? 'bg-brand-blue border-brand-blue text-white scale-110 -translate-y-1 shadow-blue-200' : 'bg-gray-50 border-gray-100 group-hover:bg-blue-50 group-hover:border-blue-100'}`}>
                    {cat.icon}
                 </div>
                 <span className={`text-[10px] font-black uppercase tracking-tight ${selectedCategory === cat.value ? 'text-brand-blue' : 'text-gray-500'}`}>
                   {cat.label}
                 </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
