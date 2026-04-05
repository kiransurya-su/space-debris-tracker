import React from 'react';
import { Search, SlidersHorizontal, Layers } from 'lucide-react';

export default function ControlPanel({ filters, setFilters }) {

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="bg-black/90 border-2 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)] p-4 flex flex-col gap-4 w-full relative group">

            {/* Corner Decorators - Aligned Perfectly with Border */}
            <div className="absolute top-[-2px] left-[-2px] w-4 h-4 border-t-2 border-l-2 border-green-400 z-20"></div>
            <div className="absolute top-[-2px] right-[-2px] w-4 h-4 border-t-2 border-r-2 border-green-400 z-20"></div>
            <div className="absolute bottom-[-2px] left-[-2px] w-4 h-4 border-b-2 border-l-2 border-green-400 z-20"></div>
            <div className="absolute bottom-[-2px] right-[-2px] w-4 h-4 border-b-2 border-r-2 border-green-400 z-20"></div>

            <div className="flex items-center justify-between border-b-2 border-green-500/50 pb-4 relative z-10">
                <div className="flex items-center gap-3">
                    <SlidersHorizontal className="text-green-400 w-5 h-5 animate-pulse" />
                    <h2 className="text-xl font-bold text-green-400 tracking-[0.2em] uppercase">SYS_PARAMS</h2>
                </div>
                <div className="text-[10px] text-green-500 font-mono flex gap-2">
                    <span className="animate-ping">■</span> RUNNING
                </div>
            </div>

            {/* Search Bar */}
            <div className="flex flex-col gap-2 relative z-10">
                <label className="text-[10px] text-green-500 font-bold uppercase tracking-[0.2em]">[ TARGET_QUERY ]</label>
                <div className="relative group">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-green-500/50" />
                    <input
                        type="text"
                        placeholder="ENTER DESIGNATION..."
                        className="w-full bg-[#001100] border border-green-500/50 rounded-none pl-9 pr-3 py-2 text-sm text-green-400 placeholder-green-700/50 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400/50 transition-all uppercase"
                        value={filters.searchQuery}
                        onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                    />
                </div>
            </div>

            {/* Altitude Filter */}
            <div className="flex flex-col gap-2 relative z-10">
                <div className="flex justify-between items-center">
                    <label className="text-[10px] text-green-500 font-bold uppercase tracking-[0.2em]">[ ALT_LIMIT ]</label>
                    <span className="text-xs text-green-400 font-mono bg-[#001100] px-2 py-0.5 border border-green-500/50">{filters.maxAltitude} KM</span>
                </div>
                <input
                    type="range"
                    min="100"
                    max="36000"
                    step="100"
                    className="w-full h-2 bg-[#001100] border border-green-500/30 appearance-none cursor-pointer accent-green-500 focus:outline-none"
                    value={filters.maxAltitude}
                    onChange={(e) => handleFilterChange('maxAltitude', parseInt(e.target.value))}
                />
                <div className="flex justify-between text-[10px] text-green-600 font-mono mt-1 font-bold">
                    <span>LEO_ZONE</span>
                    <span>MEO_ZONE</span>
                    <span>GEO_ZONE</span>
                </div>
            </div>

            {/* Risk Filter */}
            <div className="flex flex-col gap-2">
                <label className="text-[10px] text-green-500 font-bold uppercase tracking-[0.2em]">[ THREAT_TOLERANCE ]</label>
                <select
                    className="w-full bg-[#001100] border border-green-500/50 rounded-none px-3 py-2 text-sm text-green-400 focus:outline-none focus:border-green-400"
                    value={filters.minRisk}
                    onChange={(e) => handleFilterChange('minRisk', parseFloat(e.target.value))}
                >
                    <option value={0}>DEFCON 5 (ALL VISIBLE)</option>
                    <option value={0.3}>DEFCON 3 (ELEVATED RISK &gt;30%)</option>
                    <option value={0.7}>DEFCON 2 (HIGH THREAT &gt;70%)</option>
                    <option value={0.9}>DEFCON 1 (CRITICAL &gt;90%)</option>
                </select>
            </div>

            {/* Visual Toggles */}
            <div className="flex flex-col gap-3 mt-2 pt-4 border-t-2 border-green-500/30">
                <div className="flex items-center gap-2 mb-1">
                    <Layers className="text-green-500 w-4 h-4" />
                    <label className="text-[10px] text-green-500 font-bold uppercase tracking-[0.2em]">[ OPTICS_RENDER ]</label>
                </div>

                <label className="flex items-center justify-between cursor-pointer group hover:bg-[#001100] p-1 border border-transparent hover:border-green-500/30">
                    <span className="text-xs text-green-400 uppercase tracking-widest">SHOW_TRAJECTORY</span>
                    <div className={`w-8 h-4 border ${filters.showOrbitTrails ? 'border-green-400 bg-green-500/20' : 'border-green-800 bg-black'} relative`}>
                        <div className={`absolute top-0.5 left-0.5 bg-green-400 w-3 h-2.5 transition-transform ${filters.showOrbitTrails ? 'translate-x-[14px]' : ''}`}></div>
                    </div>
                    <input
                        type="checkbox"
                        className="hidden"
                        checked={filters.showOrbitTrails}
                        onChange={(e) => handleFilterChange('showOrbitTrails', e.target.checked)}
                    />
                </label>

                <label className="flex items-center justify-between cursor-pointer group hover:bg-[#001100] p-1 border border-transparent hover:border-green-500/30">
                    <span className="text-xs text-green-400 uppercase tracking-widest">THREAT_HEATMAP</span>
                    <div className={`w-8 h-4 border ${filters.showHeatmap ? 'border-green-400 bg-green-500/20' : 'border-green-800 bg-black'} relative`}>
                        <div className={`absolute top-0.5 left-0.5 bg-green-400 w-3 h-2.5 transition-transform ${filters.showHeatmap ? 'translate-x-[14px]' : ''}`}></div>
                    </div>
                    <input
                        type="checkbox"
                        className="hidden"
                        checked={filters.showHeatmap}
                        onChange={(e) => handleFilterChange('showHeatmap', e.target.checked)}
                    />
                </label>
            </div>

        </div>
    );
}
