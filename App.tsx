
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type, FunctionDeclaration } from '@google/genai';
import { Order, User, UserRole, Message, InventoryItem, CustomerProfile, OrderItemStatus, OrderItem } from './types';
import { decode, decodeAudioData, createBlob } from './services/audioUtils';
import { OrderCard } from './components/OrderCard';
import { DashboardHeader } from './components/DashboardHeader';
import { InventoryManager } from './components/InventoryManager';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { LocationPickerModal } from './components/LocationPickerModal';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [hasKey, setHasKey] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isListeningSearch, setIsListeningSearch] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<InventoryItem | null>(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('Select Location...');
  const [view, setView] = useState<'home' | 'account' | 'cart' | 'inventory' | 'order-success' | 'merchant-reviews'>('home');
  const [lastOrderId, setLastOrderId] = useState<string>('');
  const [cart, setCart] = useState<{id: string, name: string, quantity: number, price: number, imageUrl?: string}[]>([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  
  const [currency, setCurrency] = useState<'USD' | 'INR'>('INR');
  const [orders, setOrders] = useState<Order[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([
    { id: '1', name: 'Fresh Amul Milk (1L)', stock: 24, threshold: 5, category: 'Dairy', price: 66 },
    { id: '2', name: 'Whole Wheat Bread', stock: 15, threshold: 5, category: 'Bakery', price: 45 },
    { id: '3', name: 'Basmati Rice (5kg)', stock: 40, threshold: 10, category: 'Staples', price: 450 },
    { id: '4', name: 'Organic Eggs (Dozen)', stock: 20, threshold: 4, category: 'Dairy', price: 90 },
    { id: '5', name: 'Tata Salt (1kg)', stock: 100, threshold: 20, category: 'Staples', price: 28 },
    { id: '6', name: 'Red Onions (1kg)', stock: 50, threshold: 10, category: 'Vegetables', price: 40 },
    { id: '7', name: 'Potatoes (1kg)', stock: 60, threshold: 10, category: 'Vegetables', price: 35 },
    { id: '8', name: 'Sunflower Oil (1L)', stock: 30, threshold: 8, category: 'Staples', price: 165 },
    { id: '9', name: 'Tur Dal (1kg)', stock: 25, threshold: 5, category: 'Staples', price: 180 },
    { id: '10', name: 'Amul Butter (100g)', stock: 12, threshold: 3, category: 'Dairy', price: 58 },
    { id: '11', name: 'Fresh Paneer (200g)', stock: 8, threshold: 2, category: 'Dairy', price: 95 },
    { id: '12', name: 'Marie Biscuits', stock: 50, threshold: 10, category: 'Snacks', price: 30 },
    { id: '13', name: 'Tea Leaves (250g)', stock: 15, threshold: 5, category: 'Staples', price: 120 },
    { id: '14', name: 'Surf Excel Powder (1kg)', stock: 20, threshold: 5, category: 'Cleaning', price: 145 },
    { id: '15', name: 'Dishwash Gel (500ml)', stock: 18, threshold: 4, category: 'Cleaning', price: 99 },
    { id: '16', name: 'Fresh Apples (1kg)', stock: 25, threshold: 5, category: 'Fruits', price: 180 },
    { id: '17', name: 'Bananas (Dozen)', stock: 15, threshold: 5, category: 'Fruits', price: 60 },
  ]);
  
  useEffect(() => {
    const checkKey = async () => {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(selected);
    };
    checkKey();
  }, []);

  const merchantMetrics = useMemo(() => {
    const today = new Date().toDateString();
    const completedToday = orders.filter(o => o.status === 'completed' && new Date(o.timestamp).toDateString() === today);
    const revenue = completedToday.reduce((acc, order) => {
      return acc + order.items.reduce((itemSum, item) => itemSum + ((item.price || 0) * (parseInt(item.quantity) || 1)), 0);
    }, 0);

    return {
      todaySales: revenue,
      pendingActions: orders.filter(o => o.status === 'pending' || o.status === 'processing').length,
      outOfStock: inventory.filter(i => i.stock === 0).length,
      rating: 4.8
    };
  }, [orders, inventory]);

  const handleUpdateOrderStatus = (id: string, status: Order['status'], items?: OrderItem[]) => {
    setOrders(prev => prev.map(o => 
      o.id === id ? { ...o, status, items: items || o.items } : o
    ));
  };

  const handleSwitchRole = () => {
    setCurrentUser(prev => {
      if (!prev) return { phoneNumber: '9876543210', role: 'customer', name: 'Customer' };
      const newRole: UserRole = prev.role === 'shopkeeper' ? 'customer' : 'shopkeeper';
      return { 
        ...prev, 
        role: newRole, 
        name: newRole === 'shopkeeper' ? 'Admin Merchant' : 'Customer' 
      };
    });
    setView('home');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('home');
    setCart([]);
  };

  const addToCart = (item: InventoryItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: item.id, name: item.name, quantity: 1, price: item.price || 0, imageUrl: item.imageUrl }];
    });
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsCheckingOut(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const orderId = 'ORD-' + Math.random().toString(36).substr(2, 5).toUpperCase();
    const newOrder: Order = {
      id: orderId,
      customerName: currentUser?.name || 'Customer',
      customerPhone: currentUser?.phoneNumber,
      status: 'pending',
      timestamp: new Date(),
      items: cart.map(item => ({
        id: item.id,
        item: item.name,
        quantity: item.quantity.toString(),
        price: item.price,
        status: 'pending'
      }))
    };

    setOrders(prev => [...prev, newOrder]);
    setCart([]);
    setIsCheckingOut(false);
    setLastOrderId(orderId);
    setView('order-success');
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [inventory, searchQuery, selectedCategory]);

  const navigationItems = useMemo(() => {
    const items = [
      { icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Home', view: 'home' as const },
      { icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z', label: 'Orders', view: 'account' as const },
      { icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z', label: 'Cart', view: 'cart' as const, count: cart.length },
    ];
    if (currentUser?.role === 'shopkeeper') {
      return [
        { icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Dashboard', view: 'home' as const },
        { icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', label: 'Stock', view: 'inventory' as const },
      ];
    }
    return items;
  }, [cart.length, currentUser?.role]);

  if (!currentUser) {
    return (
      <div className="h-screen brand-blue flex flex-col items-center justify-center p-10 text-center text-white max-w-md mx-auto relative overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-5%] left-[-5%] w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
        
        <div className="w-28 h-28 bg-white/20 rounded-[2.5rem] flex items-center justify-center text-6xl mb-8 shadow-2xl backdrop-blur-2xl border border-white/30 animate-pulse">🏪</div>
        <h1 className="text-5xl font-black italic tracking-tighter uppercase leading-none mb-4">ShopVoice</h1>
        <p className="text-white/60 font-black uppercase tracking-[0.3em] text-[10px] mb-12">Next-Gen Order Management</p>
        
        <div className="w-full space-y-4 relative z-10">
          <button 
            onClick={() => setCurrentUser({ phoneNumber: '9876543210', role: 'shopkeeper', name: 'Admin Merchant' })}
            className="w-full bg-white text-brand-blue py-6 rounded-3xl font-black uppercase text-xs shadow-2xl hover:scale-105 active:scale-95 transition-all"
          >
            Log in as Shopkeeper
          </button>
          <button 
            onClick={() => setCurrentUser({ phoneNumber: '0000000000', role: 'customer', name: 'Customer' })}
            className="w-full bg-brand-orange text-white py-6 rounded-3xl font-black uppercase text-xs shadow-2xl hover:scale-105 active:scale-95 transition-all border border-white/20"
          >
            Log in as Customer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#f8f9fb] flex flex-col max-w-md mx-auto shadow-2xl relative overflow-hidden">
      {/* Fixed Header Container */}
      <div className="flex-none z-[150]">
        <DashboardHeader 
          user={currentUser} 
          onLogout={handleLogout} 
          onSwitchRole={handleSwitchRole}
          currency={currency} 
          onCurrencyChange={setCurrency}
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory} 
          onCategoryChange={setSelectedCategory}
          onVoiceSearch={() => {}} 
          isListening={isListeningSearch}
          deliveryAddress={deliveryAddress} 
          onLocationClick={() => setShowLocationPicker(true)}
        />
      </div>

      {/* Main Content: Scrollable */}
      <main className="flex-1 overflow-y-auto no-scrollbar scroll-smooth relative">
        <div className="pb-32 px-4 py-6 space-y-8">
          {view === 'home' && currentUser.role === 'shopkeeper' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col gap-1">
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Today's Sales</span>
                  <span className="text-xl font-black text-brand-blue">₹{merchantMetrics.todaySales.toLocaleString('en-IN')}</span>
                  <div className="w-full h-1 bg-blue-50 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-brand-blue" style={{ width: '65%' }}></div>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col gap-1">
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Pending Actions</span>
                  <span className="text-xl font-black text-brand-orange">{merchantMetrics.pendingActions} <span className="text-[10px] font-bold text-gray-400">Orders</span></span>
                  <div className="flex gap-1 mt-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full ${i < merchantMetrics.pendingActions ? 'bg-brand-orange' : 'bg-orange-50'}`}></div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center px-1">
                <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">Order Queue</h3>
                <div className="flex gap-2">
                   <span className="text-[10px] font-black bg-blue-100 text-brand-blue px-3 py-1 rounded-full">Active: {orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length}</span>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-100">
                  <p className="font-black text-xs text-gray-300 uppercase tracking-widest">Awaiting First Order</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {[...orders].reverse().map(o => (
                    <OrderCard key={o.id} order={o} user={currentUser} onUpdateStatus={handleUpdateOrderStatus} />
                  ))}
                </div>
              )}
            </div>
          )}

          {view === 'home' && currentUser.role === 'customer' && (
            <div className="space-y-8">
              {/* VIBRANT WEEKLY DEALS BANNER */}
              <div className="bg-gradient-to-tr from-[#FF512F] via-[#DD2476] to-[#7303c0] rounded-[2.5rem] min-h-[180px] py-8 relative overflow-hidden flex flex-col justify-center px-8 text-white shadow-2xl shadow-purple-200 group">
                <div className="relative z-20">
                  <div className="inline-block bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 mb-3">
                    <span className="text-[9px] font-black uppercase tracking-widest">Exclusive Offer</span>
                  </div>
                  <h2 className="text-4xl font-black italic mt-1 leading-[0.9] uppercase tracking-tighter">WEEKEND<br/>DEALS</h2>
                  <p className="text-xs font-bold mt-3 opacity-95 uppercase tracking-widest leading-relaxed">Up to <span className="text-yellow-300 font-black">50% OFF</span> on fresh<br/>Groceries & Staples</p>
                  <button className="mt-6 bg-white text-[#DD2476] px-10 py-3.5 rounded-2xl font-black text-[11px] uppercase shadow-xl transform group-hover:scale-105 transition-transform">Explore Now</button>
                </div>
                {/* Decorative Elements */}
                <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute right-4 bottom-4 w-24 h-24 bg-yellow-400/20 rounded-full blur-2xl"></div>
                <div className="absolute left-1/2 top-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] opacity-20"></div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">
                    {selectedCategory === 'All' ? 'Hot Categories' : `${selectedCategory} Essentials`}
                  </h3>
                  <span className="text-[10px] font-black text-brand-blue uppercase cursor-pointer underline underline-offset-4" onClick={() => setSelectedCategory('All')}>Reset View</span>
                </div>
                
                {filteredInventory.length === 0 ? (
                  <div className="py-24 text-center bg-white rounded-[3rem] border border-gray-100 shadow-sm">
                    <span className="text-5xl block mb-4">🛒</span>
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No matching items</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-5">
                    {filteredInventory.map(item => (
                      <div 
                        key={item.id} 
                        className="bg-white rounded-[2.5rem] p-5 border border-gray-50 shadow-sm relative group active:scale-95 transition-all overflow-hidden cursor-pointer" 
                        onClick={() => setSelectedProduct(item)}
                      >
                        <div className="h-32 flex items-center justify-center text-5xl mb-4 bg-gray-50 rounded-[2rem] group-hover:bg-blue-50 transition-all duration-300">
                          {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-contain p-2" /> : '📦'}
                        </div>
                        <h4 className="font-black text-xs text-gray-900 truncate pr-4">{item.name}</h4>
                        <p className="text-[9px] font-bold text-gray-400 uppercase mt-1.5 tracking-wider">{item.category}</p>
                        <div className="flex justify-between items-center mt-4">
                          <span className="text-brand-orange font-black text-base">₹{item.price}</span>
                          <div className="flex items-center gap-1">
                             <span className="text-[9px] font-black text-brand-blue uppercase tracking-tighter opacity-70 group-hover:opacity-100 transition-opacity">View Options</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {view === 'cart' && (
            <div className="space-y-6">
               <h2 className="text-2xl font-black text-gray-900 italic tracking-tight px-1">Shopping Cart</h2>
               {cart.length === 0 ? (
                 <div className="py-20 flex flex-col items-center justify-center bg-white rounded-[3rem] border border-dashed border-gray-200">
                    <span className="text-6xl mb-6 grayscale">🛍️</span>
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Cart is Empty</p>
                    <button onClick={() => setView('home')} className="mt-6 brand-blue text-white px-8 py-3 rounded-2xl font-black text-[10px] uppercase shadow-lg active:scale-95">Start Shopping</button>
                 </div>
               ) : (
                 <div className="space-y-4">
                   {cart.map(item => (
                     <div key={item.id} className="bg-white p-4 rounded-[2rem] border border-gray-50 shadow-sm flex items-center gap-4">
                        <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center overflow-hidden shrink-0 border border-gray-100">
                           {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-contain p-2" /> : '📦'}
                        </div>
                        <div className="flex-1 min-w-0">
                           <h4 className="font-black text-sm text-gray-900 truncate">{item.name}</h4>
                           <p className="text-brand-orange font-black text-base mt-1">₹{item.price}</p>
                        </div>
                        <div className="flex items-center bg-gray-100 rounded-2xl p-1 gap-1">
                           <button onClick={() => updateCartQuantity(item.id, -1)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M20 12H4" strokeWidth="4" strokeLinecap="round"/></svg>
                           </button>
                           <span className="w-8 text-center font-black text-sm">{item.quantity}</span>
                           <button onClick={() => updateCartQuantity(item.id, 1)} className="w-8 h-8 flex items-center justify-center text-brand-blue hover:text-brand-blue transition-colors">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="4" strokeLinecap="round"/></svg>
                           </button>
                        </div>
                     </div>
                   ))}

                   <div className="mt-8 bg-white rounded-[2.5rem] p-6 border border-gray-50 shadow-xl space-y-4">
                      <div className="flex justify-between items-center">
                         <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Subtotal</span>
                         <span className="font-black text-gray-900">₹{cartTotal}</span>
                      </div>
                      <div className="flex justify-between items-center">
                         <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Delivery</span>
                         <span className="font-black text-green-600 uppercase text-[10px]">Free</span>
                      </div>
                      <div className="h-px bg-gray-100 w-full"></div>
                      <div className="flex justify-between items-center">
                         <span className="text-xs font-black text-gray-900 uppercase tracking-widest">Grand Total</span>
                         <span className="text-xl font-black text-brand-orange">₹{cartTotal}</span>
                      </div>
                      <button 
                        onClick={handleCheckout} 
                        disabled={isCheckingOut}
                        className={`w-full py-5 rounded-[2rem] font-black text-xs uppercase shadow-2xl transition-all flex items-center justify-center gap-2 ${isCheckingOut ? 'bg-gray-300 text-gray-500' : 'brand-blue text-white active:scale-95 shadow-blue-100'}`}
                      >
                         {isCheckingOut ? (
                           <>
                             <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                             Processing...
                           </>
                         ) : 'Confirm Order'}
                      </button>
                   </div>
                 </div>
               )}
            </div>
          )}

          {view === 'account' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-gray-900 italic tracking-tight px-1">Order History</h2>
              {orders.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100 opacity-60">
                  <p className="font-black uppercase text-xs tracking-widest text-gray-400">Empty History</p>
                </div>
              ) : (
                <div className="space-y-4 pb-4">
                  {[...orders].reverse().map(o => (
                    <OrderCard key={o.id} order={o} user={currentUser} onUpdateStatus={handleUpdateOrderStatus} />
                  ))}
                </div>
              )}
            </div>
          )}
          
          {view === 'inventory' && currentUser.role === 'shopkeeper' && (
             <div className="pb-8">
               <div className="flex items-center gap-3 mb-6">
                 <button onClick={() => setView('home')} className="p-3 bg-white rounded-2xl shadow-sm text-gray-900 border border-gray-100 active:scale-90 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                 </button>
                 <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase italic">Inventory</h2>
               </div>
               <InventoryManager 
                 user={currentUser}
                 items={inventory} 
                 onAddItem={(item) => setInventory(prev => [...prev, {...item, id: Math.random().toString()}])} 
                 onUpdateItem={(id, updates) => setInventory(prev => prev.map(i => i.id === id ? {...i, ...updates} : i))} 
               />
             </div>
          )}
        </div>
      </main>

      {/* Fixed Bottom Navigation Container */}
      <nav className="flex-none z-[120] bg-white/95 backdrop-blur-xl border-t border-gray-100 flex items-center justify-around px-5 pb-safe h-22 shadow-[0_-15px_40px_rgba(0,0,0,0.08)] rounded-t-[3rem]">
        {navigationItems.map((item, i) => (
          <button 
            key={i} onClick={() => setView(item.view)}
            className={`flex flex-col items-center gap-1.5 flex-1 relative transition-all duration-300 ${view === item.view ? 'text-brand-blue scale-110 -translate-y-1' : 'text-gray-400'}`}
          >
             {item.count ? <span className="absolute -top-1.5 right-[18%] bg-brand-orange text-white text-[10px] font-black px-2.5 py-0.5 rounded-full min-w-[22px] text-center border-2 border-white shadow-xl z-20">{item.count}</span> : null}
             <div className={`p-2.5 rounded-2xl transition-all ${view === item.view ? 'bg-blue-50 shadow-inner' : 'hover:bg-gray-50'}`}>
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={item.icon}/></svg>
             </div>
             <span className="text-[9px] font-black uppercase tracking-widest leading-none">{item.label}</span>
          </button>
        ))}
      </nav>
      
      {/* Modals and Overlays with high Z-index */}
      {selectedProduct && (
        <ProductDetailsModal 
          item={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          onAddToCart={(item) => { addToCart(item); setSelectedProduct(null); }}
          onBuyNow={(item) => { addToCart(item); setView('cart'); setSelectedProduct(null); }}
          suggestions={inventory.filter(i => i.category === selectedProduct.category && i.id !== selectedProduct.id).slice(0, 4)}
        />
      )}

      {showLocationPicker && (
        <LocationPickerModal 
          currentAddress={deliveryAddress} 
          onSelect={setDeliveryAddress} 
          onClose={() => setShowLocationPicker(false)} 
        />
      )}

      {view === 'order-success' && (
          <div className="fixed inset-0 z-[500] bg-brand-blue flex flex-col items-center justify-center p-12 text-white text-center">
            <div className="w-36 h-36 bg-white/20 rounded-[4rem] flex items-center justify-center text-7xl mb-10 shadow-3xl backdrop-blur-3xl border border-white/40 animate-bounce">🛍️</div>
            <h2 className="text-5xl font-black italic mb-4 tracking-tighter uppercase leading-none">SUCCESS!</h2>
            <p className="text-white/70 font-bold uppercase tracking-widest text-[11px] mb-2">Order Confirmed</p>
            <p className="text-white font-black text-sm px-6 py-2 bg-white/10 rounded-xl mb-14">#{lastOrderId}</p>
            <div className="w-full space-y-4">
              <button onClick={() => setView('account')} className="w-full bg-white text-brand-blue py-6 rounded-[2rem] font-black uppercase text-xs shadow-2xl active:scale-95 transition-all">Track Order</button>
              <button onClick={() => setView('home')} className="w-full bg-white/10 text-white py-6 rounded-[2rem] font-black uppercase text-xs border border-white/20 active:scale-95 transition-all">Back to Home</button>
            </div>
          </div>
      )}
    </div>
  );
};

export default App;
