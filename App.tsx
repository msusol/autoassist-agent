import React, { useState } from 'react';
import { Chat } from './components/Chat';
import { Car, ShieldCheck, Wrench, Info } from 'lucide-react';
import { InventoryVehicle } from './types';

const App: React.FC = () => {
  const [recommendedInventory, setRecommendedInventory] = useState<InventoryVehicle[]>([]);

  const handleShowInventory = (vehicles: InventoryVehicle[]) => {
    setRecommendedInventory(vehicles);
  };

  return (
    <div className="h-screen w-full flex flex-col md:flex-row bg-slate-50 overflow-hidden">
      
      {/* Sidebar (Desktop) / Header (Mobile) */}
      <div className="md:w-72 bg-slate-900 text-white flex-shrink-0 flex flex-col justify-between overflow-y-auto scrollbar-hide">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Car className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">AutoAssist</span>
          </div>
          
          <nav className="space-y-2">
            <div className="px-3 py-2 bg-slate-800 rounded-md text-sm font-medium flex items-center gap-3 border-l-4 border-blue-500">
              <Wrench className="w-4 h-4 text-blue-400" />
              Service & Support
            </div>
            <div className="px-3 py-2 hover:bg-slate-800 rounded-md text-sm font-medium flex items-center gap-3 text-slate-400 cursor-pointer transition-colors">
              <ShieldCheck className="w-4 h-4" />
              My Warranty
            </div>
          </nav>
        </div>

        <div className="p-6 space-y-6">
            {/* Active Vehicle */}
            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                <p className="text-[10px] text-blue-300 mb-2 font-bold uppercase tracking-wide">Active Vehicle</p>
                <div className="flex items-start gap-3">
                    <img src="https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=200" alt="Car" className="w-12 h-12 rounded-md object-cover opacity-80" />
                    <div>
                        <p className="text-sm font-bold text-white leading-tight">2018 Volkswagen Atlas SE V6</p>
                        <p className="text-[11px] text-slate-400 mt-1">102,000 miles</p>
                    </div>
                </div>
            </div>

            {/* Recommended Inventory */}
            {recommendedInventory.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                   <p className="text-[10px] text-green-400 font-bold uppercase tracking-wide">Recommended For You</p>
                   <Info className="w-3 h-3 text-slate-500" />
                </div>
                
                <div className="space-y-3">
                  {recommendedInventory.map(car => (
                    <div key={car.id} className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700 group cursor-pointer hover:border-slate-500 transition-all">
                      <div className="h-24 w-full relative">
                         <img src={car.image} alt={car.model} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                         <span className={`absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded-sm ${car.condition === 'New' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-900'}`}>
                           {car.condition}
                         </span>
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-bold text-white truncate">{car.year} {car.model} {car.trim}</p>
                        <div className="flex justify-between items-center mt-2">
                           <p className="text-xs text-slate-400">{car.mileage > 0 ? `${(car.mileage/1000).toFixed(0)}k miles` : '0 miles'}</p>
                           <p className="text-sm font-bold text-green-400">${car.price.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
            <div>
                <h1 className="text-lg font-bold text-slate-800">Service Concierge</h1>
                <p className="text-xs text-slate-500">AI-powered scheduling, valuation, and finance.</p>
            </div>
            <div className="hidden md:block">
                 <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium border border-green-200">
                    System Online
                 </span>
            </div>
        </header>

        {/* Chat Container */}
        <div className="flex-1 overflow-hidden relative">
            <Chat onInventoryUpdate={handleShowInventory} />
        </div>
      </main>

    </div>
  );
};

export default App;