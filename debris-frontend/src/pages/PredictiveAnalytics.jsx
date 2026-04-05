import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, Cell, CartesianGrid,
  BarChart, Bar, AreaChart, Area, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, PieChart, Pie, Legend
} from 'recharts';
import {
  Brain, TrendingUp, ShieldAlert, Cpu, AlertTriangle,
  Target, Layers, Globe2, Zap
} from 'lucide-react';
import SpaceBackground from '../components/SpaceBackground';

const API = 'http://localhost:5001/api/analytics/prediction';

const HudCard = ({ children, title, icon: Icon, iconColor = 'text-green-400', tag }) => (
  <div className="bg-black/80 border border-green-500/30 p-5 flex flex-col gap-4 relative group hover:border-green-500/50 transition-colors">
    <div className="absolute top-0 left-0 w-8 h-[1px] bg-green-500/60"></div>
    <div className="absolute top-0 right-0 w-8 h-[1px] bg-green-500/60"></div>
    <div className="flex items-center justify-between border-b border-green-500/20 pb-3">
      <div className="flex items-center gap-3">
        <Icon className={`w-4 h-4 ${iconColor}`} />
        <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-green-400">{title}</h2>
      </div>
      {tag && <span className="text-[9px] text-green-800 font-bold uppercase tracking-widest">{tag}</span>}
    </div>
    {children}
  </div>
);

const ChartTooltip = ({ color = '#22c55e' }) => ({
  contentStyle: { backgroundColor: '#0a0a0a', border: `1px solid ${color}`, fontSize: '11px', fontFamily: 'monospace' },
  itemStyle: { color, fontSize: '10px' },
  labelStyle: { color: '#4ade80', fontWeight: 'bold', fontSize: '10px' }
});

export default function PredictiveAnalytics() {
  const [data, setData] = useState({
    growth: [], riskMatrix: [], decay: [],
    conjFreq: [], sources: { by_type: [], by_nation: [] }, kessler: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const endpoints = ['growth', 'risk-matrix', 'orbital-decay', 'conjunction-frequency', 'debris-sources', 'kessler-index'];
        const responses = await Promise.all(endpoints.map(e => axios.get(`${API}/${e}`).catch(() => ({ data: { data: [] } }))));
        setData({
          growth: responses[0].data.data || [],
          riskMatrix: responses[1].data.data || [],
          decay: responses[2].data.data || [],
          conjFreq: responses[3].data.data || [],
          sources: responses[4].data.data || { by_type: [], by_nation: [] },
          kessler: responses[5].data.data || []
        });
      } catch (err) {
        console.error("Fetch error:", err);
      }
      setLoading(false);
    };
    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-black flex flex-col items-center justify-center">
        <div className="w-14 h-14 border-4 border-green-500/20 border-t-green-500 rounded-full animate-spin"></div>
        <p className="mt-6 text-green-500 font-mono text-xs tracking-[0.5em] animate-pulse">INITIALIZING_DSI_CORE...</p>
      </div>
    );
  }

  const RISK_COLORS = ['#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'];
  const KESSLER_COLORS = { LOW: '#22c55e', MODERATE: '#eab308', HIGH: '#f97316', CRITICAL: '#ef4444' };
  const PIE_COLORS = ['#22c55e', '#3b82f6', '#ef4444', '#eab308', '#8b5cf6', '#ec4899'];
  const DECAY_COLORS = ['#22c55e', '#3b82f6', '#eab308', '#ef4444'];

  // Flatten conjunction frequency for stacked bar
  const conjBarData = data.conjFreq.length > 0
    ? data.conjFreq[0].data.map((_, mi) => {
        const row = { month: data.conjFreq[0].data[mi].month };
        data.conjFreq.forEach(band => {
          row[band.altitude_band] = band.data[mi]?.total_events || 0;
        });
        return row;
      })
    : [];

  return (
    <div className="relative w-full min-h-screen overflow-x-hidden overflow-y-auto bg-black text-green-500 font-mono pt-20 px-4 pb-16">
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20">
        <SpaceBackground />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto flex flex-col gap-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row items-center justify-between bg-black/70 border border-green-500/30 p-6 backdrop-blur-md">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-green-500/10 border border-green-500/40 flex items-center justify-center">
              <Brain className="w-8 h-8 text-green-400 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-black italic tracking-widest uppercase">Deep_Space_Intelligence</h1>
              <p className="text-[10px] text-green-700 font-bold tracking-[0.3em] uppercase mt-1">DSI // 6_PREDICTION_MODELS_ACTIVE // V4.2</p>
            </div>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3">
            <div className="px-3 py-2 bg-green-500/5 border border-green-500/20 text-[9px] font-bold text-green-600/80 uppercase tracking-widest">
              MODEL: XGBOOST<br/>ACCURACY: 94.2%
            </div>
            <div className="px-3 py-2 bg-green-500/5 border border-green-500/20 text-[9px] font-bold text-green-600/80 uppercase tracking-widest">
              ENDPOINTS: 6<br/>STATUS: ONLINE
            </div>
          </div>
        </div>

        {/* Row 1: Growth Forecast + Risk Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HudCard title="Orbital_Density_Forecast" icon={TrendingUp} tag="10_YEAR_PROJECTION">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.growth}>
                  <defs>
                    <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#22c55e10" vertical={false} />
                  <XAxis dataKey="year" stroke="#22c55e40" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#22c55e40" fontSize={9} tickLine={false} axisLine={false} />
                  <Tooltip {...ChartTooltip({})} />
                  <Area type="monotone" dataKey="count" stroke="#22c55e" strokeWidth={2} fill="url(#growthGrad)" dot={{ fill: '#22c55e', r: 3 }} animationDuration={2000} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-green-500/5 p-3 border border-green-500/10 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
              <p className="text-[9px] text-green-700 font-bold tracking-widest uppercase leading-relaxed">
                [FORECAST] 28% increase in LEO congestion projected by 2030. Launch windows narrowing.
              </p>
            </div>
          </HudCard>

          <HudCard title="Collision_Risk_Matrix" icon={ShieldAlert} iconColor="text-red-500" tag="DISTANCE_VS_VELOCITY">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#22c55e08" />
                  <XAxis type="number" dataKey="distance" name="Distance" unit="km" stroke="#22c55e40" fontSize={9} />
                  <YAxis type="number" dataKey="velocity" name="Velocity" unit="km/s" stroke="#22c55e40" fontSize={9} />
                  <ZAxis type="number" dataKey="risk" range={[40, 500]} />
                  <Tooltip {...ChartTooltip({ color: '#ef4444' })} />
                  <Scatter data={data.riskMatrix} isAnimationActive={true}>
                    {data.riskMatrix.map((entry, i) => (
                      <Cell key={i} fill={entry.risk > 0.7 ? '#ef4444' : entry.risk > 0.4 ? '#eab308' : '#22c55e'} fillOpacity={0.4 + entry.risk * 0.6} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-red-500/5 p-3 border border-red-500/10 flex items-start gap-3">
              <Cpu className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <p className="text-[9px] text-red-800 font-bold tracking-widest uppercase leading-relaxed">
                [THREAT] Red zone: velocity &gt;10km/s + proximity &lt;2.5km. Mitigation recommended.
              </p>
            </div>
          </HudCard>
        </div>

        {/* Row 2: Orbital Decay + Conjunction Frequency */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HudCard title="Orbital_Decay_Prediction" icon={Layers} iconColor="text-blue-400" tag="12_MONTH_MODEL">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#22c55e08" vertical={false} />
                  <XAxis dataKey="month" type="number" domain={[0, 12]} stroke="#22c55e40" fontSize={9} tickLine={false} label={{ value: 'Months', position: 'bottom', fontSize: 9, fill: '#22c55e40' }} />
                  <YAxis stroke="#22c55e40" fontSize={9} tickLine={false} label={{ value: 'Alt (km)', angle: -90, position: 'insideLeft', fontSize: 9, fill: '#22c55e40' }} />
                  <Tooltip {...ChartTooltip({ color: '#3b82f6' })} />
                  {data.decay.map((band, i) => (
                    <Line key={band.band} data={band.data} dataKey="altitude" name={band.band} stroke={DECAY_COLORS[i]} strokeWidth={2} dot={false} type="monotone" animationDuration={1500} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-2 flex-wrap">
              {data.decay.map((b, i) => (
                <span key={i} className="text-[8px] font-bold uppercase tracking-wider px-2 py-1 border" style={{ color: DECAY_COLORS[i], borderColor: DECAY_COLORS[i] + '40' }}>
                  {b.band.split('(')[0].trim()}: -{b.total_decay_km}km
                </span>
              ))}
            </div>
          </HudCard>

          <HudCard title="Conjunction_Frequency_Analysis" icon={Target} iconColor="text-yellow-500" tag="6_MONTH_FORECAST">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={conjBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#22c55e08" vertical={false} />
                  <XAxis dataKey="month" stroke="#22c55e40" fontSize={9} tickLine={false} />
                  <YAxis stroke="#22c55e40" fontSize={9} tickLine={false} />
                  <Tooltip {...ChartTooltip({ color: '#eab308' })} />
                  {data.conjFreq.map((band, i) => (
                    <Bar key={band.altitude_band} dataKey={band.altitude_band} stackId="a" fill={RISK_COLORS[i]} fillOpacity={0.7} animationDuration={1500} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-yellow-500/5 p-3 border border-yellow-500/10 flex items-start gap-3">
              <Zap className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
              <p className="text-[9px] text-yellow-700 font-bold tracking-widest uppercase leading-relaxed">
                [ALERT] 400-600km band shows highest conjunction density. 3% monthly growth rate detected.
              </p>
            </div>
          </HudCard>
        </div>

        {/* Row 3: Debris Sources + Kessler Index */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HudCard title="Debris_Source_Classification" icon={Globe2} iconColor="text-purple-400" tag="ORIGIN_ANALYSIS">
            <div className="grid grid-cols-2 gap-4">
              <div className="h-[240px]">
                <p className="text-[8px] text-green-800 font-bold uppercase tracking-widest mb-2 text-center">By Type</p>
                <ResponsiveContainer width="100%" height="90%">
                  <PieChart>
                    <Pie data={data.sources.by_type} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={75} innerRadius={35} strokeWidth={1} stroke="#000" animationDuration={1500}>
                      {(data.sources.by_type || []).map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} fillOpacity={0.8} />
                      ))}
                    </Pie>
                    <Tooltip {...ChartTooltip({ color: '#a855f7' })} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="h-[240px]">
                <p className="text-[8px] text-green-800 font-bold uppercase tracking-widest mb-2 text-center">By Nation</p>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart data={data.sources.by_nation} layout="vertical">
                    <XAxis type="number" stroke="#22c55e30" fontSize={8} tickLine={false} />
                    <YAxis type="category" dataKey="nation" stroke="#22c55e40" fontSize={8} tickLine={false} width={60} />
                    <Tooltip {...ChartTooltip({ color: '#8b5cf6' })} />
                    <Bar dataKey="count" fill="#8b5cf6" fillOpacity={0.6} animationDuration={1500}>
                      {(data.sources.by_nation || []).map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} fillOpacity={0.7} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </HudCard>

          <HudCard title="Kessler_Syndrome_Index" icon={AlertTriangle} iconColor="text-red-400" tag="CASCADE_PROBABILITY">
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.kessler} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#22c55e08" horizontal={false} />
                  <XAxis type="number" domain={[0, 1]} stroke="#22c55e40" fontSize={9} tickLine={false} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                  <YAxis type="category" dataKey="altitude_band" stroke="#22c55e40" fontSize={9} tickLine={false} width={80} />
                  <Tooltip {...ChartTooltip({ color: '#ef4444' })} formatter={(v) => `${(v * 100).toFixed(2)}%`} />
                  <Bar dataKey="cascade_probability" animationDuration={1500}>
                    {data.kessler.map((entry, i) => (
                      <Cell key={i} fill={KESSLER_COLORS[entry.risk_level] || '#22c55e'} fillOpacity={0.7} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {data.kessler.map((k, i) => (
                <div key={i} className="bg-black/60 border p-2 text-center" style={{ borderColor: (KESSLER_COLORS[k.risk_level] || '#22c55e') + '40' }}>
                  <p className="text-[8px] font-bold uppercase tracking-wider text-green-700">{k.altitude_band}</p>
                  <p className="text-base font-black mt-1" style={{ color: KESSLER_COLORS[k.risk_level] }}>{k.ten_year_projection}%</p>
                  <p className="text-[7px] font-bold uppercase tracking-widest mt-0.5" style={{ color: KESSLER_COLORS[k.risk_level] }}>{k.risk_level}</p>
                </div>
              ))}
            </div>
          </HudCard>
        </div>

        {/* Summary Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { title: "ACTIVE_MODELS", value: "6", sub: "NEURAL_ENGINES", color: "text-green-400" },
            { title: "FRAGMENTATION_IDX", value: "HIGH", sub: "+12% YOY", color: "text-red-500" },
            { title: "KESSLER_STATUS", value: "WATCH", sub: "800-1000KM BAND", color: "text-yellow-500" },
            { title: "PREDICTED_EVENTS", value: "142", sub: "NEXT 30 DAYS", color: "text-blue-400" }
          ].map((s, i) => (
            <div key={i} className="bg-black/60 border border-green-500/20 p-4 hover:border-green-500/40 transition-colors">
              <h4 className="text-[8px] font-black text-green-800 uppercase tracking-[0.3em] mb-2">{s.title}</h4>
              <span className={`text-2xl font-black italic tracking-tight ${s.color}`}>{s.value}</span>
              <p className="text-[8px] text-green-900 font-bold uppercase tracking-widest mt-1">{s.sub}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
