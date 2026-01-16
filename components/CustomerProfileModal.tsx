
import React from 'react';
import { CustomerProfile, Order } from '../types';

interface CustomerProfileModalProps {
  profile: CustomerProfile;
  onClose: () => void;
}

export const CustomerProfileModal: React.FC<CustomerProfileModalProps> = ({ profile, onClose }) => {
  const getStatusStyle = (status: Order['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'processing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden max-h-[85vh] flex flex-col animate-slide-up">
        {/* Profile Header */}
        <div className="brand-orange p-8 text-white relative">
          <div className="flex justify-between items-start relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner border border-white/30">
                👤
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight">{profile.name}</h2>
                <p className="text-white/80 font-bold text-sm tracking-wide">{profile.phoneNumber}</p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="p-2 bg-black/10 hover:bg-black/20 rounded-full transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <svg className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        
        {/* Orders Content */}
        <div className="p-6 flex-1 overflow-y-auto no-scrollbar bg-gray-50/50">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Past Orders History</h3>
            <span className="bg-orange-100 text-brand-orange text-[10px] font-black px-2 py-0.5 rounded-full">
              {profile.orders.length} TOTAL
            </span>
          </div>

          <div className="space-y-4">
            {profile.orders.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-3 opacity-20">📦</div>
                <p className="text-gray-400 font-bold text-sm italic">No previous orders recorded for this user.</p>
              </div>
            ) : (
              [...profile.orders].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((order) => (
                <div 
                  key={order.id} 
                  className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-gray-900 text-sm">#{order.id}</span>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${getStatusStyle(order.status)} uppercase tracking-tighter`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-bold mt-0.5">
                        {new Date(order.timestamp).toLocaleDateString('en-IN', { 
                          day: 'numeric', 
                          month: 'short', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-gray-50 pt-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-gray-50 rounded flex items-center justify-center text-[10px]">🛒</div>
                          <span className="text-xs font-bold text-gray-700">{item.item}</span>
                        </div>
                        <span className="text-xs font-black text-gray-400">×{item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {order.items.some(i => i.price) && (
                    <div className="mt-3 pt-2 border-t border-dashed border-gray-100 flex justify-between items-center">
                      <span className="text-[10px] font-black text-gray-400 uppercase">Total Amount</span>
                      <span className="text-sm font-black text-brand-orange">
                        ₹{order.items.reduce((acc, curr) => acc + (curr.price || 0) * (parseInt(curr.quantity) || 1), 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Footer Actions */}
        <div className="p-4 bg-white border-t border-gray-100">
          <button 
            onClick={onClose} 
            className="w-full py-4 brand-orange text-white rounded-2xl font-black text-xs uppercase shadow-xl shadow-orange-100 active:scale-95 transition-transform"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
};
