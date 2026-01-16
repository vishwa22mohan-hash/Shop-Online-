
import React, { useState } from 'react';
import { Order, OrderItem, OrderItemStatus, User } from '../types';

interface OrderCardProps {
  order: Order;
  user: User;
  onUpdateStatus: (id: string, status: Order['status'], items?: OrderItem[]) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, user, onUpdateStatus }) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [showItemCancelConfirm, setShowItemCancelConfirm] = useState<string | null>(null);
  const [showTracking, setShowTracking] = useState(false);
  const [targetStatus, setTargetStatus] = useState<Order['status'] | null>(null);

  const isMerchant = user.role === 'shopkeeper';

  const statusStyles = {
    pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    processing: 'bg-blue-50 text-brand-blue border-blue-200',
    shipped: 'bg-purple-50 text-purple-700 border-purple-200',
    arrived: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    completed: 'bg-green-50 text-green-700 border-green-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
  };

  const total = order.items.reduce((sum, item) => {
    if (item.status === 'cancelled') return sum;
    return sum + (item.price || 0) * (parseInt(item.quantity) || 1);
  }, 0);

  const handleStatusClick = (status: Order['status']) => {
    if (!isMerchant) return;
    setTargetStatus(status);
    setShowConfirm(true);
  };

  const confirmUpdate = () => {
    if (targetStatus && isMerchant) {
      onUpdateStatus(order.id, targetStatus);
    }
    setShowConfirm(false);
  };

  const handleCancelItem = (itemId: string) => {
    const updatedItems = order.items.map(item => 
      item.id === itemId ? { ...item, status: 'cancelled' as OrderItemStatus } : item
    );
    const allCancelled = updatedItems.every(i => i.status === 'cancelled');
    onUpdateStatus(order.id, allCancelled ? 'cancelled' : order.status, updatedItems);
    setShowItemCancelConfirm(null);
  };

  const trackingSteps: { status: Order['status']; label: string; icon: string; desc: string }[] = [
    { status: 'pending', label: 'Placed', icon: '📝', desc: 'Order received by shop' },
    { status: 'processing', label: 'Packing', icon: '📦', desc: 'Items are being prepared' },
    { status: 'shipped', label: 'Shipped', icon: '🚚', desc: 'Handed to delivery partner' },
    { status: 'arrived', label: 'Arrived', icon: '📍', desc: 'Near your location' },
    { status: 'completed', label: 'Delivered', icon: '✅', desc: 'Successfully received' },
  ];

  const currentStepIndex = trackingSteps.findIndex(s => s.status === order.status);
  const activeItems = order.items.filter(i => i.status !== 'cancelled');

  return (
    <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden card-shadow mb-4 relative">
      <div className="p-4 flex justify-between items-start border-b border-gray-50">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">#{order.id}</span>
            <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border uppercase ${statusStyles[order.status]}`}>{order.status}</span>
          </div>
          <h4 className="font-black text-gray-900 mt-1 leading-tight">{order.customerName}</h4>
        </div>
        <div className="text-right">
           <p className="text-[9px] font-bold text-gray-400 uppercase">{new Date(order.timestamp).toLocaleDateString()}</p>
           <p className="text-brand-orange font-black text-sm mt-1">₹{total.toLocaleString('en-IN')}</p>
        </div>
      </div>
      
      {/* Tracking Summary Toggle */}
      {order.status !== 'cancelled' && (
        <div className="px-4 py-2 bg-gray-50/50 border-b border-gray-50 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-blue animate-pulse"></span>
            <span className="text-[10px] font-black text-brand-blue uppercase tracking-widest">
              {order.status === 'completed' ? 'Order Fulfilled' : `Next: ${trackingSteps[currentStepIndex + 1]?.label || 'Finished'}`}
            </span>
          </div>
          <button onClick={() => setShowTracking(!showTracking)} className="text-[9px] font-black text-gray-400 uppercase underline">
            {showTracking ? 'Hide Details' : 'Track Status'}
          </button>
        </div>
      )}

      {showTracking && order.status !== 'cancelled' && (
        <div className="p-6 bg-white border-b border-gray-50 animate-in slide-in-from-top duration-300">
          <div className="relative">
            <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-gray-100"></div>
            <div className="absolute left-[15px] top-4 w-0.5 bg-brand-blue transition-all duration-700" style={{ height: `${(currentStepIndex / (trackingSteps.length - 1)) * 100}%` }}></div>

            <div className="space-y-6">
              {trackingSteps.map((step, i) => {
                const isCompleted = i <= currentStepIndex;
                const isCurrent = i === currentStepIndex;
                return (
                  <div key={step.status} className={`flex items-start gap-4 transition-all ${isCompleted ? 'opacity-100' : 'opacity-40'}`}>
                    <div className={`z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-sm border-2 ${isCurrent ? 'bg-brand-blue border-white text-white scale-125' : isCompleted ? 'bg-white border-brand-blue text-brand-blue' : 'bg-white border-gray-200 text-gray-400'}`}>
                      {isCompleted && !isCurrent ? '✓' : step.icon}
                    </div>
                    <div className="flex-1">
                      <p className={`text-xs font-black uppercase tracking-tight ${isCurrent ? 'text-brand-blue' : 'text-gray-900'}`}>{step.label}</p>
                      <p className="text-[10px] font-medium text-gray-400">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="p-4 bg-gray-50/20 space-y-3">
        {order.items.map((item, i) => (
          <div key={i} className={`flex justify-between items-center text-xs ${item.status === 'cancelled' ? 'opacity-50' : ''}`}>
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${item.status === 'cancelled' ? 'bg-gray-300' : 'bg-brand-blue'}`}></div>
              <span className={`font-bold ${item.status === 'cancelled' ? 'text-gray-400 line-through' : 'text-gray-700'}`}>{item.item}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-black text-gray-500">× {item.quantity}</span>
              {isMerchant && item.status !== 'cancelled' && order.status === 'pending' && (
                <button onClick={() => setShowItemCancelConfirm(item.id)} className="p-1.5 bg-red-50 text-red-500 rounded-lg border border-red-100">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {isMerchant && (
        <div className="p-3 bg-white flex gap-2">
          {order.status === 'pending' && (
            <button onClick={() => handleStatusClick('processing')} className="flex-1 brand-blue text-white font-black text-[10px] uppercase py-3 rounded-2xl shadow-lg shadow-blue-100 active:scale-95 transition-transform">Start Packing</button>
          )}
          {order.status === 'processing' && (
            <button onClick={() => handleStatusClick('shipped')} className="flex-1 bg-purple-600 text-white font-black text-[10px] uppercase py-3 rounded-2xl shadow-lg shadow-purple-100 active:scale-95 transition-transform">Ship Order</button>
          )}
          {order.status === 'shipped' && (
            <button onClick={() => handleStatusClick('arrived')} className="flex-1 bg-indigo-600 text-white font-black text-[10px] uppercase py-3 rounded-2xl shadow-lg shadow-indigo-100 active:scale-95 transition-transform">At Destination</button>
          )}
          {order.status === 'arrived' && (
            <button onClick={() => handleStatusClick('completed')} className="flex-1 bg-green-600 text-white font-black text-[10px] uppercase py-3 rounded-2xl shadow-lg shadow-green-100 active:scale-95 transition-transform">Deliver Now</button>
          )}
          <button className="flex-1 bg-white border border-gray-100 text-gray-500 font-black text-[10px] uppercase py-3 rounded-2xl">Invoice</button>
        </div>
      )}

      {showConfirm && isMerchant && (
        <div className="fixed inset-0 z-[200] bg-gray-900/95 backdrop-blur-xl flex flex-col items-center justify-end">
          <div className="w-full max-w-md bg-white rounded-t-[3.5rem] p-8 space-y-6 animate-in slide-in-from-bottom duration-500 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-brand-blue rounded-3xl flex items-center justify-center text-3xl mb-4 text-white shadow-2xl shadow-blue-200">
                {targetStatus === 'shipped' ? '🚚' : targetStatus === 'arrived' ? '📍' : targetStatus === 'completed' ? '✅' : '📦'}
              </div>
              <h2 className="text-2xl font-black text-gray-900 italic tracking-tighter uppercase">Ready to {targetStatus}?</h2>
              <p className="text-[10px] font-black text-brand-blue uppercase tracking-widest mt-1">Order Summary</p>
            </div>

            <div className="bg-gray-50 rounded-3xl p-5 space-y-3 border border-gray-100">
               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-200 pb-2 mb-2">Items in this shipment</p>
               {activeItems.map((item, idx) => (
                 <div key={idx} className="flex justify-between items-center">
                   <div className="flex items-center gap-3">
                     <span className="text-xs">🛒</span>
                     <span className="text-xs font-bold text-gray-700">{item.item}</span>
                   </div>
                   <span className="text-xs font-black text-brand-blue">× {item.quantity}</span>
                 </div>
               ))}
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button onClick={confirmUpdate} className="w-full py-5 brand-blue text-white rounded-[1.8rem] font-black text-xs uppercase shadow-2xl shadow-blue-100 active:scale-95 transition-transform">
                Confirm {targetStatus}
              </button>
              <button onClick={() => setShowConfirm(false)} className="w-full py-5 bg-gray-100 text-gray-500 rounded-[1.8rem] font-black text-xs uppercase tracking-widest">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
