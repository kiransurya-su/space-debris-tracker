import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Target, Activity, Zap, ChevronRight, Globe, Layers, Navigation } from 'lucide-react';
import SpaceBackground from '../components/SpaceBackground';

export default function Home() {
  return (
    <div className="relative w-full h-full min-h-screen overflow-x-hidden overflow-y-auto bg-black text-green-500 font-mono">
      
      {/* 1. Base Layer - Deep Space */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
        <SpaceBackground />
      </div>

      {/* 2. Hero Section */}
      <div className="relative z-10 w-full min-h-screen flex flex-col items-center justify-center pt-24 px-6 pb-20">
        
        {/* Decorative Grid - Faded in Background */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(#22c55e_0.5px,transparent_0.5px)] [background-size:40px_40px] opacity-[0.05] pointer-events-none"></div>

        <div className="mt-20 flex flex-col items-center text-center max-w-5xl">
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-green-500/10 border border-green-500/30 text-[10px] font-bold uppercase tracking-[0.4em] mb-12 animate-pulse transition-all hover:bg-green-500/20">
             <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></span>
             Live_Debris_Tracking_Network // LEO_GEO_MEO
          </div>

          <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter leading-none mb-4 group cursor-default">
            SPACE <span className="text-black bg-green-500 px-4 transition-all group-hover:bg-green-400">DEBRIS</span>
            <br />
            <span className="tracking-[0.15em] opacity-80 group-hover:opacity-100 transition-opacity">TRACKER</span>
          </h1>

          <p className="text-sm md:text-lg text-green-600/80 max-w-2xl mt-8 font-bold tracking-[0.1em] uppercase leading-relaxed">
            Real-time orbital monitoring and collision risk analysis for the global satellite infrastructure. Powered by cutting-edge telemetry and AI-driven trajectory prediction.
          </p>

          <div className="flex flex-col md:flex-row items-center gap-6 mt-16">
            <Link 
              to="/dashboard" 
              className="px-12 py-5 bg-green-500 text-black font-black uppercase tracking-[0.3em] text-lg hover:bg-green-400 transition-all shadow-[0_0_50px_rgba(34,197,94,0.3)] hover:shadow-[0_0_80px_rgba(34,197,94,0.5)] flex items-center gap-4 relative group overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12"></div>
              INITIALIZE_SYSTEM <ChevronRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </Link>

            <Link 
              to="/visualization" 
              className="px-12 py-5 border-2 border-green-500/50 text-green-500 font-black uppercase tracking-[0.3em] text-lg hover:border-green-400 hover:bg-green-500/5 transition-all flex items-center gap-4 relative group"
            >
              <Globe className="w-6 h-6 group-hover:rotate-12 transition-transform" /> TACTICAL_VIEW
              {/* Corner accents */}
              <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-green-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-green-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </Link>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-7xl w-full mt-32 relative z-10">
          {[
            { icon: Target, label: "Precision Tracking", value: "0.01M ACCURACY" },
            { icon: Shield, label: "Collision Mitigation", value: "AI PREDICTIVE" },
            { icon: Activity, label: "Live Telemetry", value: "LOW LATENCY" },
            { icon: Zap, label: "Threat Detection", value: "INSTANT ALERTS" }
          ].map((item, idx) => (
            <div key={idx} className="bg-black/80 border border-green-500/20 p-8 group hover:border-green-500/60 transition-all hover:-translate-y-2 relative cursor-default">
              {/* Scanline background only on card */}
              <div className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.08] bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,#22c55e_2px,#22c55e_4px)] transition-opacity pointer-events-none"></div>
              
              <item.icon className="w-10 h-10 mb-6 text-green-800 group-hover:text-green-400 transition-colors" />
              <h3 className="text-[10px] font-bold text-green-700 uppercase tracking-[0.2em] mb-2">{item.label}</h3>
              <div className="text-xl font-black text-green-500 tracking-wider font-mono">[{item.value}]</div>
              
              {/* Corner Decorators */}
              <div className="absolute top-[-2px] left-[-2px] w-4 h-4 border-t-2 border-l-2 border-green-900 group-hover:border-green-400 transition-colors"></div>
              <div className="absolute bottom-[-2px] right-[-2px] w-4 h-4 border-b-2 border-r-2 border-green-900 group-hover:border-green-400 transition-colors"></div>
            </div>
          ))}
        </div>

        {/* Informational Sections */}
        <div className="max-w-7xl w-full mt-40 grid grid-cols-1 md:grid-cols-2 gap-20">
          <div className="flex flex-col gap-8">
            <h2 className="text-4xl font-black uppercase tracking-tight italic border-l-8 border-green-500 pl-8">
              THE MISSION: <br /> <span className="text-green-800">ORBITAL SUSTAINABILITY</span>
            </h2>
            <p className="text-lg text-green-600/80 leading-relaxed font-bold tracking-wide">
              With over 100 million pieces of debris currently orbiting Earth, the risk of a Kessler Syndrome event is higher than ever. Our system provides the visualization and analytics necessary to navigate this increasingly crowded environment safely.
            </p>
            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="bg-black/40 border border-green-500/10 p-6">
                <div className="text-3xl font-black text-green-500 mb-2">128M+</div>
                <div className="text-[10px] font-bold text-green-700 uppercase tracking-[0.2em]">TRACKED OBJECTS</div>
              </div>
              <div className="bg-black/40 border border-green-500/10 p-6">
                <div className="text-3xl font-black text-green-500 mb-2">24/7</div>
                <div className="text-[10px] font-bold text-green-700 uppercase tracking-[0.2em]">LIVE MONITORING</div>
              </div>
            </div>
          </div>

          <div className="relative group">
             {/* Fake Terminal View */}
             <div className="bg-black/90 border border-green-500/40 w-full h-[400px] overflow-hidden relative shadow-[0_0_40px_rgba(34,197,94,0.1)]">
                <div className="bg-green-500/10 h-8 border-b border-green-500/40 flex items-center px-4 gap-2">
                   <div className="w-2 h-2 rounded-full bg-red-500/60"></div>
                   <div className="w-2 h-2 rounded-full bg-yellow-500/60"></div>
                   <div className="w-2 h-2 rounded-full bg-green-500/60"></div>
                   <span className="text-[9px] font-bold text-green-600/60 uppercase ml-4 tracking-[0.2em]">System_Logs_Terminal</span>
                </div>
                <div className="p-6 font-mono text-[11px] leading-6 select-none opacity-80 group-hover:opacity-100 transition-opacity">
                   <div className="text-green-400">[SYSTEM] Initialization sequence started...</div>
                   <div className="text-green-500">[UPLINK] Connected to GS_Network_Omega</div>
                   <div className="text-green-500">[SCANNER] Sweep LEO region: 1,402 new objects detected</div>
                   <div className="text-yellow-600">[ALERT] Potential close approach detected: OBJ_9982 vs SAT_CENTURY</div>
                   <div className="text-green-500">[ANALYTICS] Probability of collision: 0.0004%</div>
                   <div className="text-green-500">[LOG] Database sync complete. All systems nominal.</div>
                   <div className="text-green-700 mt-4 animate-pulse">_</div>
                </div>
                {/* Visual Glitch Overlays */}
                <div className="absolute top-0 left-0 w-full h-full bg-green-500/5 pointer-events-none group-hover:animate-pulse"></div>
                <div className="absolute top-1/2 left-0 w-full h-[1px] bg-green-400 group-hover:scale-y-[100] transition-transform duration-[2000ms] opacity-5"></div>
             </div>
             {/* Large Lucide Icon as Decoration */}
             <Navigation className="absolute -bottom-10 -right-10 w-48 h-48 text-green-500/10 -rotate-[30deg] z-[-1]" />
          </div>
        </div>

        {/* Bottom Footer Area */}
        <div className="w-full max-w-7xl mt-60 border-t border-green-500/20 pt-20 pb-20 grid grid-cols-1 md:grid-cols-3 gap-12">
           <div className="flex flex-col gap-6">
              <div className="text-2xl font-black tracking-widest text-green-500 flex items-center gap-3">
                 <Shield className="w-8 h-8" /> DEBRIS_FORCE
              </div>
              <p className="text-xs text-green-700/60 leading-relaxed font-bold tracking-widest uppercase">
                 Advanced orbital monitoring for the era of space commercialization.
              </p>
           </div>
           
           <div className="flex flex-col gap-6">
              <h4 className="text-xs font-black text-green-500 uppercase tracking-[0.3em]">Network_Nodes</h4>
              <ul className="flex flex-col gap-3 text-[10px] text-green-700/80 font-bold tracking-widest cursor-pointer">
                 <li className="hover:text-green-400 transition-colors flex items-center gap-2 underline underline-offset-4 decoration-green-900">GLOBAL_TELEMETRY_SCAN</li>
                 <li className="hover:text-green-400 transition-colors flex items-center gap-2 underline underline-offset-4 decoration-green-900">COLLISION_RISK_INDEX</li>
                 <li className="hover:text-green-400 transition-colors flex items-center gap-2 underline underline-offset-4 decoration-green-900">HISTORICAL_TREND_DATA</li>
              </ul>
           </div>

           <div className="flex flex-col gap-6">
              <h4 className="text-xs font-black text-green-500 uppercase tracking-[0.3em]">System_Status</h4>
              <div className="flex items-center gap-4 text-green-800 text-[10px] font-bold tracking-widest">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div> ONLINE
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> SYNCED
                 </div>
              </div>
              <p className="text-[9px] text-green-900 font-bold uppercase tracking-widest">
                 Version 2.4.9 // Tactical_Alpha_Release
              </p>
           </div>
        </div>

      </div>
      
      {/* Scroll to Top UI (Mock) */}
      <div className="fixed bottom-8 right-8 z-50 pointer-events-auto">
         <button 
           onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
           className="w-12 h-12 bg-green-500/10 border border-green-500/40 hover:bg-green-500 hover:text-black transition-all flex items-center justify-center group"
          >
           <ChevronRight className="w-6 h-6 -rotate-90 group-hover:-translate-y-1 transition-transform" />
         </button>
      </div>

    </div>
  );
}
