import React, { useState } from 'react';
import GlobeViewer from '../components/GlobeViewer';
import SpaceBackground from '../components/SpaceBackground';
import { Target, ShieldAlert, Cpu, Crosshair } from 'lucide-react';

export default function Visualization() {
  const [filters] = useState({
    searchQuery: '',
    minAltitude: 0,
    maxAltitude: 36000,
    minRisk: 0.7, // High threat monitoring by default
    showOrbitTrails: true,
    showHeatmap: true
  });

  return (
    <div className="relative w-full h-full min-h-screen overflow-hidden bg-black text-green-500 font-mono pt-16">
      
      {/* 1. BASE LAYER - DEEP SPACE */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-30">
        <SpaceBackground />
      </div>

      {/* 2. CORE LAYER - 3D GLOBE */}
      <div className="fixed inset-0 z-10">
        <GlobeViewer filters={filters} />
      </div>

      {/* 3. TACTICAL OVERLAYS */}
      <div className="relative z-20 pointer-events-none w-full h-full flex flex-col justify-between p-6">
        
        {/* Top Left Status */}
        <div className="flex flex-col gap-4 pointer-events-auto">
          <div className="bg-black/80 border-l-4 border-green-500 p-4 backdrop-blur-md w-72 relative">
             <div className="absolute top-0 right-0 p-2 opacity-20">
                <Target className="w-8 h-8" />
             </div>
             <h2 className="text-xs font-black uppercase tracking-[0.3em] text-green-700 mb-1">Tactical_Monitoring</h2>
             <div className="text-xl font-bold tracking-widest text-green-400">[ ACTIVE_SCAN ]</div>
             <div className="mt-4 flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 animate-ping"></div>
                <span className="text-[10px] font-bold text-green-600 tracking-[0.2em]">DEEP_ORBITAL_RECON</span>
             </div>
          </div>

          <div className="bg-black/80 border-l-4 border-red-500 p-4 backdrop-blur-md w-72 relative">
             <h2 className="text-xs font-black uppercase tracking-[0.3em] text-red-900 mb-1">Threat_Environment</h2>
             <div className="text-xl font-bold tracking-widest text-red-500 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 animate-bounce" /> HIGH_RISK
             </div>
             <p className="text-[9px] mt-2 text-red-800 font-bold tracking-widest uppercase">
                Monitoring objects with <br/> Probability of collision 70%
             </p>
          </div>
        </div>

        {/* Center Crosshair (Visual Only) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 pointer-events-none">
           <Crosshair className="w-32 h-32 text-green-500 animate-[spin_10s_linear_infinite]" />
           <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-4 h-4 border border-green-500 rounded-full animate-pulse"></div>
           </div>
        </div>

        {/* Bottom Right Telemetry */}
        <div className="flex justify-end mt-auto pointer-events-auto">
           <div className="bg-black/80 border-r-4 border-green-500 p-6 backdrop-blur-md w-80 text-right">
              <div className="flex items-center justify-end gap-3 mb-6">
                 <span className="text-[10px] font-bold text-green-700 uppercase tracking-[0.4em]">Hardware_Link</span>
                 <Cpu className="w-4 h-4 text-green-500" />
              </div>
              
              <div className="flex flex-col gap-4">
                 <div className="flex justify-between items-center border-b border-green-900/40 pb-2">
                    <span className="text-[9px] font-bold text-green-800">LATENCY</span>
                    <span className="text-xs text-green-400 font-mono tracking-widest">0.02ms</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-green-900/40 pb-2">
                    <span className="text-[9px] font-bold text-green-800">SIGNAL_STRENGTH</span>
                    <span className="text-xs text-green-400 font-mono tracking-widest">99.2%</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold text-green-800">ENCRYPTION</span>
                    <span className="text-xs text-green-400 font-mono tracking-widest">AES-256</span>
                 </div>
              </div>

              <div className="mt-8">
                 <div className="text-[9px] font-black text-green-900 uppercase tracking-[0.3em] mb-2">Tactical_Grid_Overlay</div>
                 <div className="grid grid-cols-5 gap-1">
                    {[...Array(15)].map((_, i) => (
                       <div key={i} className={`h-1 bg-green-500 ${Math.random() > 0.5 ? 'opacity-20' : 'opacity-80 animate-pulse'}`}></div>
                    ))}
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Decorative HUD Markers */}
      <div className="absolute top-1/4 right-10 flex flex-col gap-2 pointer-events-none opacity-40 translate-y-16">
         <div className="w-4 h-[1px] bg-green-500 ml-auto"></div>
         <div className="w-8 h-[1px] bg-green-500 ml-auto"></div>
         <div className="w-4 h-[1px] bg-green-500 ml-auto"></div>
      </div>

    </div>
  );
}
