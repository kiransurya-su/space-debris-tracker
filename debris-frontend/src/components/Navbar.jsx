import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Activity, Globe, Brain, Zap, Cpu } from 'lucide-react';

export default function Navbar() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatGST = (date) => {
    // Add 4 hours for Gulf Standard Time (GST, UTC+4)
    const gstDate = new Date(date.getTime() + (4 * 60 * 60 * 1000));
    const year = gstDate.getUTCFullYear();
    const month = String(gstDate.getUTCMonth() + 1).padStart(2, '0');
    const day = String(gstDate.getUTCDate()).padStart(2, '0');
    const hours = String(gstDate.getUTCHours()).padStart(2, '0');
    const minutes = String(gstDate.getUTCMinutes()).padStart(2, '0');
    const seconds = String(gstDate.getUTCSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} // ${hours}:${minutes}:${seconds}`;
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 pointer-events-none">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between pointer-events-auto mt-2">
        
        {/* Left Status Indicators */}
        <div className="hidden md:flex items-center gap-6 bg-black/60 backdrop-blur-md border border-green-500/30 px-4 py-2 relative">
          <div className="absolute top-0 left-0 w-2 h-[2px] bg-green-500"></div>
          <div className="absolute bottom-0 right-0 w-2 h-[2px] bg-green-500"></div>
          
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-500 animate-pulse rounded-full"></div>
            <span className="text-[10px] font-bold tracking-[0.2em] text-green-500/80 uppercase">
              UPLINK: ACTIVE
            </span>
          </div>
          <div className="w-[1px] h-4 bg-green-500/20"></div>
          <div className="flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-green-500/60" />
            <span className="text-[10px] font-bold tracking-[0.2em] text-green-500/80 uppercase">
              SYS: NOMINAL
            </span>
          </div>
        </div>

        {/* Center Navigation Links */}
        <div className="flex items-center gap-1 bg-black/80 backdrop-blur-xl border border-green-500/50 p-1 relative shadow-[0_0_20px_rgba(34,197,94,0.15)]">
          {/* Corner accents */}
          <div className="absolute -top-1 -left-1 w-2 h-2 border-t border-l border-green-400"></div>
          <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b border-r border-green-400"></div>

          <NavLink 
            to="/" 
            className={({ isActive }) => `
              flex items-center gap-2 px-4 py-2 transition-all duration-300 relative group
              ${isActive ? 'bg-green-500/20 text-green-400' : 'text-green-700 hover:text-green-500 hover:bg-green-500/5'}
            `}
          >
            <Home className="w-4 h-4" />
            <span className="text-xs font-bold tracking-[0.2em] uppercase">Home</span>
          </NavLink>

          <div className="w-[1px] h-5 bg-green-500/20"></div>

          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => `
              flex items-center gap-2 px-4 py-2 transition-all duration-300 relative group
              ${isActive ? 'bg-green-500/20 text-green-400' : 'text-green-700 hover:text-green-500 hover:bg-green-500/5'}
            `}
          >
            <Activity className="w-4 h-4" />
            <span className="text-xs font-bold tracking-[0.2em] uppercase">Dashboard</span>
          </NavLink>

          <div className="w-[1px] h-5 bg-green-500/20"></div>

          <NavLink 
            to="/visualization" 
            className={({ isActive }) => `
              flex items-center gap-2 px-4 py-2 transition-all duration-300 relative group
              ${isActive ? 'bg-green-500/20 text-green-400' : 'text-green-700 hover:text-green-500 hover:bg-green-500/5'}
            `}
          >
            <Globe className="w-4 h-4" />
            <span className="text-xs font-bold tracking-[0.2em] uppercase">Tactical</span>
          </NavLink>

          <div className="w-[1px] h-5 bg-green-500/20"></div>

          <NavLink 
            to="/intelligence" 
            className={({ isActive }) => `
              flex items-center gap-2 px-4 py-2 transition-all duration-300 relative group
              ${isActive ? 'bg-green-500/20 text-green-400' : 'text-green-700 hover:text-green-500 hover:bg-green-500/5'}
            `}
          >
            <Brain className="w-4 h-4" />
            <span className="text-xs font-bold tracking-[0.2em] uppercase">Intelligence</span>
          </NavLink>
        </div>

        {/* Right Action/Time */}
        <div className="hidden md:flex items-center gap-4 bg-black/60 backdrop-blur-md border border-green-500/30 px-4 py-2 relative">
          <div className="absolute top-0 right-0 w-2 h-[2px] bg-green-500"></div>
          <div className="absolute bottom-0 left-0 w-2 h-[2px] bg-green-500"></div>
          
          <div className="flex flex-col items-end">
            <span className="text-[9px] font-bold text-green-600/60 uppercase tracking-widest leading-none">Global Standard Time</span>
            <span className="text-xs font-bold text-green-400 font-mono tracking-widest">
              {formatGST(currentTime)}
            </span>
          </div>
          <Zap className="w-4 h-4 text-green-500 animate-pulse ml-2" />
        </div>
      </div>
    </nav>
  );
}
