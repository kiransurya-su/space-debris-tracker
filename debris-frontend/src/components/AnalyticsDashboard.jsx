import React, { useEffect, useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { AlertTriangle, Satellite, ShieldAlert, Activity } from 'lucide-react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || '';

const COLORS = ['#22c55e', '#eab308', '#ef4444', '#3b82f6'];
const ZONE_COLORS = { LEO: '#22c55e', MEO: '#eab308', GEO: '#ef4444', HEO: '#3b82f6' };

/**
 * Right-side analytics panel (stats cards + charts)
 */
export default function AnalyticsDashboard() {
    const [summary, setSummary] = useState({ totalSatellites: 0, highRiskCount: 0 });
    const [riskTrendData, setRiskTrendData] = useState([]);
    const [altitudeData, setAltitudeData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const [sumRes, distRes, trendRes] = await Promise.all([
                    axios.get(`${API_BASE}/api/analytics/summary`),
                    axios.get(`${API_BASE}/api/analytics/distribution`),
                    axios.get(`${API_BASE}/api/analytics/risk-trend`)
                ]);

                setSummary(sumRes.data);

                if (distRes.data.distribution) {
                    setAltitudeData(distRes.data.distribution);
                }

                if (trendRes.data.trend && trendRes.data.trend.length > 0) {
                    setRiskTrendData(trendRes.data.trend);
                } else {
                    const now = new Date();
                    const placeholderTrend = [];
                    for (let i = 5; i >= 0; i--) {
                        const t = new Date(now.getTime() - i * 15 * 60000);
                        placeholderTrend.push({
                            time: t.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
                            risk: 0
                        });
                    }
                    setRiskTrendData(placeholderTrend);
                }

                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch analytics", error);
                setLoading(false);
            }
        };

        fetchAnalytics();
        const interval = setInterval(fetchAnalytics, 10000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="bg-black/90 border-2 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)] p-5 flex flex-col items-center justify-center w-full h-64 relative">
                {/* Corner Decorators - Aligned Perfectly with Border */}
                <div className="absolute top-[-2px] left-[-2px] w-4 h-4 border-t-2 border-l-2 border-green-400 z-20"></div>
                <div className="absolute top-[-2px] right-[-2px] w-4 h-4 border-t-2 border-r-2 border-green-400 z-20"></div>
                <div className="absolute bottom-[-2px] left-[-2px] w-4 h-4 border-b-2 border-l-2 border-green-400 z-20"></div>
                <div className="absolute bottom-[-2px] right-[-2px] w-4 h-4 border-b-2 border-r-2 border-green-400 z-20"></div>
                <div className="w-16 h-16 border-[3px] border-green-500/20 border-t-green-500 animate-[spin_2s_linear_infinite] relative">
                    <div className="absolute inset-2 border-[2px] border-red-500/20 border-b-red-500 animate-[spin_1.5s_linear_infinite_reverse]"></div>
                </div>
                <p className="mt-6 text-green-500 font-mono tracking-[0.3em] text-xs animate-pulse">INITIALIZING TELEMETRY...</p>
            </div>
        );
    }

    return (
        <div className="bg-black/90 border-2 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)] p-4 flex flex-col gap-3 w-full relative group">

            {/* Corner Decorators - Aligned Perfectly with Border */}
            <div className="absolute top-[-2px] left-[-2px] w-4 h-4 border-t-2 border-l-2 border-green-400 z-20"></div>
            <div className="absolute top-[-2px] right-[-2px] w-4 h-4 border-t-2 border-r-2 border-green-400 z-20"></div>
            <div className="absolute bottom-[-2px] left-[-2px] w-4 h-4 border-b-2 border-l-2 border-green-400 z-20"></div>
            <div className="absolute bottom-[-2px] right-[-2px] w-4 h-4 border-b-2 border-r-2 border-green-400 z-20"></div>

            {/* Top Value Cards */}
            <div className="grid grid-cols-2 gap-3 relative z-10 shrink-0">
                <div className="bg-[#001100] border border-green-500/50 p-3 flex flex-col items-center justify-center relative">
                    <Satellite className="text-green-400 w-6 h-6 mb-1" />
                    <span className="text-3xl font-bold text-green-400 tracking-widest">{summary.totalSatellites}</span>
                    <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest mt-1 text-center whitespace-nowrap">[ ACTIVE_TARGETS ]</span>
                </div>

                <div className="bg-[#1a0505] border border-red-500/50 p-3 flex flex-col items-center justify-center relative">
                    {summary.highRiskCount > 0 && (
                        <div className="absolute top-0 w-full h-1 bg-red-600 animate-pulse shadow-[0_0_10px_rgba(220,38,38,0.8)]"></div>
                    )}
                    <ShieldAlert className={`${summary.highRiskCount > 0 ? 'text-red-500 animate-bounce' : 'text-red-900'} w-6 h-6 mb-1`} />
                    <span className={`text-3xl font-bold tracking-widest ${summary.highRiskCount > 0 ? 'text-red-500' : 'text-red-900'}`}>
                        {summary.highRiskCount}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-widest mt-1 text-center whitespace-nowrap ${summary.highRiskCount > 0 ? 'text-red-500' : 'text-red-900'}`}>[ THREAT_COUNT ]</span>
                </div>
            </div>

            {/* Risk Trend Chart */}
            <div className="flex flex-col gap-1 shrink-0">
                <div className="flex items-center gap-2 border-b border-green-500/30 pb-1">
                    <Activity className="w-3.5 h-3.5 text-green-500" />
                    <label className="text-[10px] text-green-500 font-bold uppercase tracking-[0.2em]">[ SYSTEM_RISK_TREND ]</label>
                </div>
                <div style={{ width: '100%', height: 110 }} className="mt-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={riskTrendData}>
                            <Line type="stepAfter" dataKey="risk" stroke="#22c55e" strokeWidth={2} dot={false} isAnimationActive={false} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: '1px solid #22c55e', borderRadius: '0', fontFamily: 'monospace', fontSize: '11px' }}
                                itemStyle={{ color: '#22c55e' }}
                                formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'RISK']}
                                labelStyle={{ display: 'none' }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Orbital Distribution - Horizontal Bar Chart */}
            <div className="flex flex-col gap-2 border-t border-green-500/30 pt-3 shrink-0">
                <label className="text-[10px] text-green-500 font-bold uppercase tracking-[0.2em]">[ ORBITAL_DISTRIBUTION ]</label>
                <div className="flex flex-col gap-2 mt-1">
                    {altitudeData.map((zone, index) => {
                        const maxVal = Math.max(...altitudeData.map(d => d.value), 1);
                        const percent = (zone.value / maxVal) * 100;
                        const color = ZONE_COLORS[zone.name] || COLORS[index % COLORS.length];
                        return (
                            <div key={zone.name} className="flex items-center gap-3">
                                <span className="text-[10px] font-bold uppercase tracking-widest w-8 text-right" style={{ color }}>{zone.name}</span>
                                <div className="flex-1 h-4 bg-[#001100] border border-green-900/50 relative overflow-hidden">
                                    <div
                                        className="h-full transition-all duration-1000 ease-out relative"
                                        style={{ width: `${Math.max(percent, 2)}%`, backgroundColor: color, opacity: 0.8 }}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/10"></div>
                                    </div>
                                    {/* Scanline effect on bars */}
                                    <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,0,0,0.15)_2px,rgba(0,0,0,0.15)_4px)] pointer-events-none"></div>
                                </div>
                                <span className="text-xs font-bold tracking-wider w-10 text-right" style={{ color }}>{zone.value}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

/**
 * Bottom alert bar — full-width scrolling alert ticker
 */
export function AlertBar() {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/analytics/history?limit=50`);
                setHistory(res.data.data || []);
            } catch (error) {
                console.error("Failed to fetch alerts", error);
            }
        };

        fetchAlerts();
        const interval = setInterval(fetchAlerts, 10000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-black/95 border-t border-red-500/20 shadow-[0_-4px_20px_rgba(0,0,0,0.8)] px-4 py-2 flex flex-col gap-1 w-full relative backdrop-blur-sm mt-auto">
            {/* Header */}
            <div className="flex items-center gap-3 shrink-0">
                <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />
                <label className="text-[10px] text-red-500 font-bold uppercase tracking-[0.2em]">[ LIVE_AI_ALERTS ]</label>
                <div className="flex-1 h-[1px] bg-red-900/40"></div>
                <span className="text-[10px] text-red-700 font-mono">{history.length} EVENTS</span>
            </div>

            {/* Horizontal scrolling alert cards */}
            <div className="flex gap-3 overflow-x-auto pb-1 custom-scrollbar">
                {history.length === 0 ? (
                    <div className="text-xs text-green-700 text-center py-2 font-mono border border-green-900/50 bg-[#001100] flex-1 shrink-0">
                        STATUS: NOMINAL — NO THREATS DETECTED
                    </div>
                ) : (
                    history.slice(0, 30).map((alert, i) => {
                        const riskPercent = ((alert.riskScore || 0) * 100).toFixed(1);
                        const isHighRisk = alert.riskScore > 0.8;
                        const isCritical = alert.riskScore > 0.85;

                        return (
                            <div
                                key={alert._id || i}
                                className={`shrink-0 w-[260px] border p-2.5 flex flex-col gap-1 transition-colors cursor-pointer relative overflow-hidden
                                    ${isCritical
                                        ? 'bg-[#2a0000] border-red-500/60 hover:bg-[#3a0000]'
                                        : isHighRisk
                                            ? 'bg-[#1a0505] border-red-500/30 hover:bg-[#2a0505]'
                                            : 'bg-[#1a1a05] border-yellow-500/30 hover:bg-[#2a2a05]'
                                    }`}
                            >
                                {/* Critical pulse indicator */}
                                {isCritical && (
                                    <div className="absolute top-0 left-0 w-full h-[2px] bg-red-500 animate-pulse"></div>
                                )}

                                {/* Satellite pair */}
                                <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-bold text-red-400 tracking-wider truncate max-w-[180px]">
                                        {alert.satelliteA || 'UNK'} <span className="text-red-800">::</span> {alert.satelliteB || 'UNK'}
                                    </span>
                                </div>

                                {/* Metrics row */}
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] text-red-600/80 font-mono">
                                        T-{new Date(alert.timestamp).toLocaleTimeString()}
                                    </span>
                                    <span className="text-[10px] text-red-700 font-mono">
                                        RNG:{alert.distance != null ? alert.distance.toFixed(2) : '-'}KM
                                    </span>
                                    <span className={`text-[11px] font-bold font-mono px-1.5 py-0.5 ${isCritical
                                            ? 'text-red-400 bg-red-500/20 border border-red-500/40 animate-pulse'
                                            : isHighRisk
                                                ? 'text-red-500 bg-red-500/10'
                                                : 'text-yellow-500 bg-yellow-500/10'
                                        }`}>
                                        {riskPercent}%
                                    </span>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
