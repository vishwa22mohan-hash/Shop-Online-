
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

interface LocationPickerModalProps {
  currentAddress: string;
  onSelect: (address: string) => void;
  onClose: () => void;
}

interface MapResult {
  title: string;
  address: string;
  uri?: string;
}

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({ currentAddress, onSelect, onClose }) => {
  const [search, setSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<MapResult[]>([]);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const savedLocations = [
    { label: 'Home', address: 'Near police station, Ramkrishna Nagar, 411038', icon: '🏠' },
    { label: 'Work', address: 'Tech Park Towers, Sector 5, 411057', icon: '🏢' },
  ];

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
      });
    }
  }, []);

  const handleSearch = async () => {
    if (!search.trim()) return;
    
    setIsSearching(true);
    try {
      // Always create a fresh instance to use the latest environment API key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash", // Using gemini-2.5-flash which supports googleMaps tool
        contents: `Find precise locations or addresses for: "${search}"`,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: userCoords || undefined
            }
          }
        },
      });

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const mapResults: MapResult[] = groundingChunks
        .filter((chunk: any) => chunk.maps)
        .map((chunk: any) => ({
          title: chunk.maps.title,
          address: chunk.maps.uri ? "Found via Google Maps" : "Address details restricted",
          uri: chunk.maps.uri
        }));

      if (mapResults.length === 0 && response.text) {
        setResults([{ title: search, address: response.text.slice(0, 100) }]);
      } else {
        setResults(mapResults);
      }
    } catch (error: any) {
      console.error("Map search failed:", error);
      if (error.message?.includes("Requested entity was not found")) {
        // If 404 occurs, prompt the user to re-select their key
        if (confirm("Your API key might be invalid or from an unpaid project. Re-select your API key?")) {
          await (window as any).aistudio.openSelectKey();
        }
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleGetCurrentLocation = () => {
    if (userCoords) {
      onSelect(`Current Location (${userCoords.latitude.toFixed(4)}, ${userCoords.longitude.toFixed(4)})`);
      onClose();
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        onSelect("Current Location: " + position.coords.latitude.toFixed(4) + ", " + position.coords.longitude.toFixed(4));
        onClose();
      }, () => {
        alert("Unable to retrieve location. Please type manually.");
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-white rounded-t-[2.5rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[85vh]">
        <div className="h-1.5 w-12 bg-gray-200 rounded-full mx-auto mt-3 mb-4"></div>
        
        <div className="px-6 pb-8 space-y-6 overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-gray-900">Delivery Address</h2>
            <button onClick={onClose} className="p-2 text-gray-400">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-orange">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              </div>
              <input 
                type="text" 
                placeholder="Search powered by Google Maps..."
                className="w-full bg-gray-50 rounded-2xl py-4 pl-12 pr-24 text-sm font-medium border border-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button 
                onClick={handleSearch}
                disabled={isSearching || !search.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 brand-orange text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase shadow-md disabled:opacity-50"
              >
                {isSearching ? '...' : 'Search'}
              </button>
            </div>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest pl-2">Requires a paid Gemini API key</p>
          </div>

          {results.length > 0 && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-brand-orange px-1">Search Results</h3>
              {results.map((res, i) => (
                <div key={i} className="w-full flex items-start gap-4 p-4 rounded-2xl border-2 border-orange-50 bg-white hover:border-brand-orange transition-all text-left">
                  <span className="text-xl mt-1">📍</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-gray-900">{res.title}</p>
                    <p className="text-xs text-gray-500 font-medium truncate">{res.address}</p>
                    {res.uri && (
                      <a href={res.uri} target="_blank" rel="noopener noreferrer" className="text-[10px] text-brand-orange underline font-black block mt-1 uppercase">View on Maps</a>
                    )}
                  </div>
                  <button 
                    onClick={() => { onSelect(res.title); onClose(); }}
                    className="mt-2 bg-orange-100 text-brand-orange px-3 py-1 rounded-lg text-[10px] font-black uppercase"
                  >
                    Select
                  </button>
                </div>
              ))}
            </div>
          )}

          <button 
            onClick={handleGetCurrentLocation}
            className="w-full flex items-center gap-4 p-4 rounded-2xl bg-orange-50 border border-orange-100 group active:scale-95 transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-brand-orange shadow-sm group-hover:bg-brand-orange group-hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/></svg>
            </div>
            <div className="text-left">
              <p className="text-sm font-black text-brand-orange">Use current location</p>
              <p className="text-[10px] text-orange-600 font-bold opacity-70">Using GPS for better accuracy</p>
            </div>
          </button>

          <div className="space-y-3">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Saved Addresses</h3>
            {savedLocations.map((loc, i) => (
              <button 
                key={i}
                onClick={() => { onSelect(loc.address); onClose(); }}
                className="w-full flex items-start gap-4 p-4 rounded-2xl border border-gray-100 hover:border-brand-orange hover:bg-orange-50/30 transition-all text-left group"
              >
                <span className="text-xl mt-1">{loc.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black text-gray-900">{loc.label}</p>
                  <p className="text-xs text-gray-500 font-medium truncate">{loc.address}</p>
                </div>
                <div className="mt-2 w-4 h-4 rounded-full border-2 border-gray-200 group-hover:border-brand-orange flex items-center justify-center">
                  {currentAddress === loc.address && <div className="w-2 h-2 rounded-full bg-brand-orange"></div>}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
