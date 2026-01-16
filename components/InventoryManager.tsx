
import React, { useState, useRef, useMemo } from 'react';
import { InventoryItem, User } from '../types';

interface InventoryManagerProps {
  items: InventoryItem[];
  user: User;
  onUpdateItem: (id: string, updates: Partial<InventoryItem>) => void;
  onAddItem: (item: Omit<InventoryItem, 'id'>) => void;
}

export const InventoryManager: React.FC<InventoryManagerProps> = ({ items, user, onUpdateItem, onAddItem }) => {
  const isMerchant = user.role === 'shopkeeper';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<InventoryItem>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', stock: 0, threshold: 5, imageUrl: '', price: 0 });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const [activeEditId, setActiveEditId] = useState<string | null>(null);

  const stats = useMemo(() => ({
    total: items.length,
    low: items.filter(i => i.stock <= i.threshold).length,
    out: items.filter(i => i.stock === 0).length
  }), [items]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isNew: boolean, id?: string) => {
    if (!isMerchant) return;
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (isNew) {
          setNewItem(prev => ({ ...prev, imageUrl: base64 }));
        } else if (id) {
          onUpdateItem(id, { imageUrl: base64 });
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const triggerEditUpload = (id: string) => {
    if (!isMerchant) return;
    setActiveEditId(id);
    editFileInputRef.current?.click();
  };

  return (
    <div className="space-y-4 pb-24 px-1">
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, true)}/>
      <input type="file" ref={editFileInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, false, activeEditId || undefined)}/>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Items', value: stats.total, color: 'text-brand-blue bg-white' },
          { label: 'Low Stock', value: stats.low, color: 'text-brand-orange bg-white' },
          { label: 'Out of Stock', value: stats.out, color: 'text-red-600 bg-white' }
        ].map((stat, i) => (
          <div key={i} className={`${stat.color} p-4 rounded-3xl flex flex-col items-center justify-center border border-gray-100 shadow-sm`}>
            <span className="text-xl font-black">{stat.value}</span>
            <span className="text-[8px] font-black uppercase tracking-widest text-center mt-1 opacity-60">{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
        <div className="p-6 bg-gray-900 text-white flex justify-between items-center">
          <div>
            <h3 className="font-black text-base tracking-tight uppercase italic">Stock Management</h3>
            <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">Update your shop shelves</p>
          </div>
          {isMerchant && (
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-2xl ${showAddForm ? 'bg-red-500 rotate-45 scale-110' : 'bg-brand-blue hover:bg-brand-blue/90 scale-100'}`}
            >
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="4" strokeLinecap="round"/></svg>
            </button>
          )}
        </div>

        {showAddForm && isMerchant && (
          <div className="p-6 bg-blue-50/50 border-b border-blue-100 animate-in slide-in-from-top duration-300">
             <form onSubmit={(e) => { e.preventDefault(); onAddItem(newItem); setShowAddForm(false); setNewItem({ name: '', stock: 0, threshold: 5, imageUrl: '', price: 0 }); }} className="space-y-4">
                <div className="flex flex-col gap-4">
                   <div className="flex gap-4">
                      <div onClick={() => fileInputRef.current?.click()} className="w-24 h-24 rounded-3xl bg-white border-2 border-dashed border-brand-blue/40 flex items-center justify-center cursor-pointer overflow-hidden group relative shrink-0 shadow-lg">
                         {newItem.imageUrl ? (
                           <>
                             <img src={newItem.imageUrl} className="w-full h-full object-cover"/>
                             <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                               <span className="text-white text-[10px] font-black">CHANGE</span>
                             </div>
                           </>
                         ) : (
                           <div className="text-center">
                             <span className="text-3xl block">📸</span>
                             <span className="text-[8px] font-black text-brand-blue uppercase">Photo</span>
                           </div>
                         )}
                      </div>
                      <div className="flex-1 flex flex-col justify-center">
                         <label className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Item Label</label>
                         <input required placeholder="E.g. Fresh Tomatoes" className="w-full p-4 rounded-2xl border-2 border-gray-100 text-sm font-black focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/10 outline-none transition-all bg-white" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})}/>
                      </div>
                   </div>

                   <div className="grid grid-cols-3 gap-3">
                      <div className="flex flex-col">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Stock</label>
                        <input type="number" placeholder="Qty" className="p-4 rounded-2xl border-2 border-gray-100 text-sm font-black bg-white focus:border-brand-blue outline-none" value={newItem.stock} onChange={e => setNewItem({...newItem, stock: Number(e.target.value)})}/>
                      </div>
                      <div className="flex flex-col">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Price</label>
                        <input type="number" placeholder="₹" className="p-4 rounded-2xl border-2 border-gray-100 text-sm font-black bg-white focus:border-brand-blue outline-none" value={newItem.price} onChange={e => setNewItem({...newItem, price: Number(e.target.value)})}/>
                      </div>
                      <div className="flex flex-col">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Alert</label>
                        <input type="number" placeholder="Limit" className="p-4 rounded-2xl border-2 border-gray-100 text-sm font-black bg-white focus:border-brand-blue outline-none" value={newItem.threshold} onChange={e => setNewItem({...newItem, threshold: Number(e.target.value)})}/>
                      </div>
                   </div>

                   <button type="submit" className="w-full bg-brand-blue text-white font-black py-5 rounded-[2rem] text-sm uppercase shadow-2xl shadow-blue-200 active:scale-95 transition-all mt-2 border-b-4 border-blue-800">
                     Save New Product
                   </button>
                </div>
             </form>
          </div>
        )}

        <div className="divide-y divide-gray-50">
          {items.map(item => (
            <div key={item.id} className="p-5 flex items-center gap-5 hover:bg-gray-50/50 transition-colors">
              <div 
                onClick={() => isMerchant && triggerEditUpload(item.id)}
                className={`w-16 h-16 rounded-[1.5rem] bg-gray-50 flex items-center justify-center border-2 border-gray-100 shadow-inner overflow-hidden relative shrink-0 ${isMerchant ? 'cursor-pointer group/img' : ''}`}
              >
                {item.imageUrl ? (
                  <img src={item.imageUrl} className="w-full h-full object-cover" alt={item.name}/>
                ) : (
                  <span className="text-3xl opacity-10 font-black">{item.name[0]}</span>
                )}
                {isMerchant && (
                  <div className="absolute inset-0 bg-brand-blue/60 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center transition-opacity">
                     <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" strokeWidth="3"/></svg>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="font-black text-gray-900 text-sm truncate leading-none mb-1.5">{item.name}</h4>
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-black px-2 py-1 rounded-lg border uppercase tracking-wider ${item.stock <= item.threshold ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                    {item.stock <= item.threshold ? 'Low Stock' : 'In Stock'}
                  </span>
                  <span className="text-[10px] font-black text-brand-orange bg-orange-50 px-2 py-1 rounded-lg">₹{item.price || 0}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                 {isMerchant && editingId === item.id ? (
                   <div className="flex flex-col gap-2 animate-in slide-in-from-right-4 duration-300">
                     <div className="grid grid-cols-2 gap-2">
                        <input 
                          type="number" 
                          className="w-16 p-2 bg-white border-2 border-brand-blue rounded-xl text-xs font-black outline-none" 
                          value={editValues.stock} 
                          onChange={e => setEditValues({...editValues, stock: Number(e.target.value)})}
                        />
                        <input 
                          type="number" 
                          className="w-16 p-2 bg-white border-2 border-brand-blue rounded-xl text-xs font-black outline-none" 
                          value={editValues.price} 
                          onChange={e => setEditValues({...editValues, price: Number(e.target.value)})}
                        />
                     </div>
                     <button 
                        onClick={() => { onUpdateItem(item.id, editValues); setEditingId(null); }} 
                        className="w-full bg-green-600 text-white p-2.5 rounded-xl shadow-lg font-black text-[10px] uppercase border-b-2 border-green-800"
                      >
                        Save
                      </button>
                   </div>
                 ) : (
                   <div className="flex items-center gap-4">
                     <div className="text-right">
                       <span className={`block text-lg font-black leading-none ${item.stock <= item.threshold ? 'text-red-500' : 'text-gray-900'}`}>{item.stock}</span>
                       <span className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em]">Units</span>
                     </div>
                     {isMerchant && (
                       <button 
                          onClick={() => { setEditingId(item.id); setEditValues(item); }} 
                          className="w-12 h-12 bg-gray-50 text-gray-400 hover:text-brand-blue hover:bg-blue-50 rounded-2xl flex items-center justify-center transition-all active:scale-90 border border-gray-100 shadow-sm"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeWidth="3"/></svg>
                       </button>
                     )}
                   </div>
                 )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
