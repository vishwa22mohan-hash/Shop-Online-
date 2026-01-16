
import React from 'react';
import { InventoryItem } from '../types';

interface ProductDetailsModalProps {
  item: InventoryItem;
  onClose: () => void;
  onAddToCart: (item: InventoryItem) => void;
  onBuyNow: (item: InventoryItem) => void;
  suggestions: InventoryItem[];
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({ 
  item, 
  onClose, 
  onAddToCart, 
  onBuyNow,
  suggestions 
}) => {
  const feedbacks = [
    { user: "Rahul S.", rating: 5, comment: "Extremely fresh and delivered on time. Highly recommend!" },
    { user: "Priya K.", rating: 4, comment: "Good quality, though the packaging could be better." }
  ];

  return (
    <div className="fixed inset-0 z-[700] flex items-end justify-center sm:items-center p-0 sm:p-4 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-lg bg-white rounded-t-[3.5rem] sm:rounded-[3.5rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col h-[92vh] sm:h-auto sm:max-h-[92vh]">
        <div className="h-1.5 w-12 bg-gray-200 rounded-full mx-auto mt-4 mb-2 sm:hidden shrink-0"></div>
        
        <div className="overflow-y-auto no-scrollbar flex-1 pb-44">
          <div className="relative h-80 bg-gray-50 flex items-center justify-center p-8 shrink-0">
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 bg-white/90 backdrop-blur p-3 rounded-full shadow-xl z-10 hover:bg-white transition-colors"
            >
              <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            {item.imageUrl ? (
              <img src={item.imageUrl} className="w-full h-full object-contain drop-shadow-2xl" alt={item.name} />
            ) : (
              <span className="text-9xl">📦</span>
            )}
          </div>

          <div className="p-8 space-y-10">
            <div>
              <div className="flex justify-between items-start gap-4">
                <h2 className="text-3xl font-black text-gray-900 tracking-tighter leading-none">{item.name}</h2>
                <div className="bg-orange-50 px-5 py-3 rounded-3xl shrink-0 border border-orange-100 shadow-sm">
                  <span className="text-brand-orange font-black text-2xl italic">₹{item.price || '0'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className={`w-5 h-5 ${i < 4 ? 'fill-current' : 'text-gray-200'}`} viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  ))}
                </div>
                <span className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">(128 Verified Reviews)</span>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[12px] font-black uppercase tracking-[0.25em] text-gray-400 border-l-4 border-brand-blue pl-4">Product Philosophy</h3>
              <p className="text-gray-600 leading-relaxed text-base font-medium">
                Sourced with care, our {item.name.toLowerCase()} represents the peak of organic farming. 
                Hand-picked and double-checked for quality, ensuring every bite is as fresh as it gets.
              </p>
            </div>

            <div className="space-y-5">
              <h3 className="text-[12px] font-black uppercase tracking-[0.25em] text-gray-400 border-l-4 border-yellow-400 pl-4">What Customers Say</h3>
              <div className="space-y-4">
                {feedbacks.map((f, i) => (
                  <div key={i} className="bg-gray-50/50 rounded-[2.5rem] p-6 border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[12px] font-black text-gray-900 uppercase tracking-tight">{f.user}</span>
                      <div className="flex text-yellow-400 scale-90">
                         {[...Array(5)].map((_, star) => (
                           <svg key={star} className={`w-4 h-4 ${star < f.rating ? 'fill-current' : 'text-gray-200'}`} viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                         ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 font-medium italic leading-relaxed">"{f.comment}"</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <h3 className="text-[12px] font-black uppercase tracking-[0.25em] text-gray-400 border-l-4 border-green-400 pl-4">More Like This</h3>
              <div className="flex gap-5 overflow-x-auto no-scrollbar pb-4">
                {suggestions.filter(s => s.id !== item.id).map(suggested => (
                  <div key={suggested.id} className="min-w-[160px] bg-white border border-gray-100 rounded-[2rem] p-4 shadow-sm text-center flex flex-col items-center">
                    <div className="h-28 w-full bg-gray-50 rounded-[1.5rem] mb-4 flex items-center justify-center overflow-hidden border border-gray-50 shadow-inner">
                       {suggested.imageUrl ? <img src={suggested.imageUrl} className="w-full h-full object-contain p-2"/> : <span className="text-4xl">📦</span>}
                    </div>
                    <p className="text-[11px] font-black text-gray-800 truncate w-full mb-1 uppercase tracking-tight">{suggested.name}</p>
                    <p className="text-[12px] font-black text-brand-orange">₹{suggested.price || '0'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SIDE-BY-SIDE ACTION BAR FOR ADD TO CART AND BUY NOW */}
        <div className="shrink-0 p-6 pb-10 bg-white border-t border-gray-100 flex gap-4 z-[800] shadow-[0_-25px_50px_rgba(0,0,0,0.12)] rounded-t-[3.5rem] pb-safe">
          <button 
            onClick={() => onAddToCart(item)}
            className="flex-1 bg-white border-2 border-brand-blue text-brand-blue font-black py-5 rounded-[2rem] uppercase text-[10px] tracking-widest active:scale-95 transition-all shadow-md hover:bg-blue-50 flex flex-col items-center justify-center gap-1 leading-none"
          >
            <svg className="w-5 h-5 text-brand-blue mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            Add to Cart
          </button>
          
          <button 
            onClick={() => onBuyNow(item)}
            className="flex-1 bg-brand-blue text-black font-black py-5 rounded-[2rem] uppercase text-[12px] tracking-[0.1em] shadow-2xl shadow-blue-200 active:scale-95 transition-all flex flex-col items-center justify-center gap-1 leading-none border-b-4 border-blue-700"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
              </svg>
              <span className="text-black font-black">BUY NOW</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
