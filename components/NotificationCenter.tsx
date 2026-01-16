
import React from 'react';

export interface Notification {
  id: string;
  type: 'offer' | 'delivery' | 'deal' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
}

interface NotificationCenterProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onClearAll: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ 
  notifications, 
  onClose, 
  onMarkRead, 
  onClearAll 
}) => {
  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'offer': return '🎁';
      case 'delivery': return '🚚';
      case 'deal': return '🔥';
      default: return '📢';
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-start justify-center sm:items-center p-0 sm:p-4 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-md bg-white rounded-b-[2rem] sm:rounded-[2rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[80vh]">
        <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-xl font-black text-gray-900">Notifications</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Stay updated with ShopVoice</p>
          </div>
          <div className="flex gap-2">
            <button onClick={onClearAll} className="text-[10px] font-black text-brand-orange uppercase hover:opacity-70">Clear All</button>
            <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <div className="overflow-y-auto no-scrollbar flex-1 p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="py-12 flex flex-col items-center text-center opacity-40">
              <span className="text-5xl mb-4">📭</span>
              <p className="font-bold text-gray-500">No new updates right now</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div 
                key={n.id} 
                onClick={() => onMarkRead(n.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex gap-4 ${n.isRead ? 'bg-white border-gray-100' : 'bg-orange-50 border-orange-100 ring-1 ring-orange-200 shadow-sm'}`}
              >
                <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-gray-50 flex items-center justify-center text-2xl shrink-0">
                  {getIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-black text-gray-900 text-sm truncate">{n.title}</h4>
                    <span className="text-[9px] font-bold text-gray-400 uppercase whitespace-nowrap ml-2">
                      {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-tight">{n.message}</p>
                </div>
                {!n.isRead && <div className="w-2 h-2 rounded-full bg-brand-orange shrink-0 mt-1"></div>}
              </div>
            ))
          )}
        </div>
        
        <div className="p-4 bg-gray-50 text-center">
          <p className="text-[10px] font-bold text-gray-400">Showing last {notifications.length} updates</p>
        </div>
      </div>
    </div>
  );
};
