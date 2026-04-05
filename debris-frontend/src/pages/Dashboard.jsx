import React, { useState } from 'react';
import GlobeViewer from '../components/GlobeViewer';
import ControlPanel from '../components/ControlPanel';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import { AlertBar } from '../components/AnalyticsDashboard';
import SpaceBackground from '../components/SpaceBackground';
import { Activity } from 'lucide-react';

export default function Dashboard() {
  const [filters, setFilters] = useState({
    searchQuery: '',
    minAltitude: 0,
    maxAltitude: 2000,
    minRisk: 0,
    showOrbitTrails: false,
    showHeatmap: false
  });

  return (
    <div className="relative w-full h-full min-h-screen overflow-hidden bg-black text-[#38bdf8] font-mono selection:bg-green-500/30 flex flex-col pt-16">
      
      {/* 1. BASE LAYER - DEEP SPACE STARS */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-50">
        <SpaceBackground />
      </div>

      {/* 2. CORE LAYER - 3D GLOBE / EARTH TRACKING MAP */}
      <div className="fixed inset-0 z-10">
        <GlobeViewer filters={filters} />
      </div>

      {/* 3. ATMOSPHERIC OVERLAYS - CRT GRAIN & SCANLINES */}
      <div className="crt-overlay"></div>
      <div className="crt-scanline"></div>

      {/* 4. HUD UI OVERLAYS */}
      <div className="relative z-20 pointer-events-none w-full h-full flex flex-col justify-between">
        
        {/* Top Header - Rigid HUD Style (Repurposed for Dashboard Title) */}
        <div className="w-full flex items-start justify-center pt-4 pointer-events-none">
          <div className="flex flex-col items-center bg-black/60 px-8 py-2 border-b border-x border-green-500/30 backdrop-blur-md relative shadow-black pointer-events-auto scale-90">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-green-500/50"></div>
            <div className="absolute bottom-0 left-0 w-4 h-[2px] bg-green-500"></div>
            <div className="absolute bottom-0 right-0 w-4 h-[2px] bg-green-500"></div>

            <div className="flex items-center gap-3">
              <Activity className="text-green-500 w-5 h-5 animate-pulse drop-shadow-[0_0_8px_rgba(34,197,94,1)]" />
              <h1 className="text-xl font-bold tracking-[0.2em] text-green-500 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)] uppercase">
                COMMAND_CENTER // V2.4
              </h1>
            </div>
          </div>
        </div>

        {/* HUD Panels Area */}
        <div className="flex-1 relative mt-4 px-6 pb-4 pointer-events-none overflow-hidden">
          {/* Left Controls */}
          <div className="absolute left-6 top-2 bottom-20 pointer-events-auto w-[340px] flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2">
            <ControlPanel filters={filters} setFilters={setFilters} />
          </div>

          {/* Right Analytics */}
          <div className="absolute right-6 top-2 bottom-20 pointer-events-auto w-[380px] flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2">
            <AnalyticsDashboard />
          </div>
        </div>

        {/* Bottom Alert Bar (Scrolling Ticker) */}
        <div className="pointer-events-auto w-full">
          <AlertBar />
        </div>
      </div>

      {/* Decorative HUD Corner Brackets */}
      <div className="absolute top-[64px] left-0 w-16 h-16 border-t-4 border-l-4 border-green-500/40 pointer-events-none m-4 z-30 opacity-60"></div>
      <div className="absolute top-[64px] right-0 w-16 h-16 border-t-4 border-r-4 border-green-500/40 pointer-events-none m-4 z-30 opacity-60"></div>
      <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-green-500/40 pointer-events-none m-4 z-30 opacity-60 mb-20"></div>
      <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-green-500/40 pointer-events-none m-4 z-30 opacity-60 mb-20"></div>

    </div>
  );
}
