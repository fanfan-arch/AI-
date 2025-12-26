
import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, Line, ComposedChart
} from 'recharts';
import { PowerDataPoint } from '../types';

interface ForecastChartProps {
  data: PowerDataPoint[];
  title?: string;
  subTitle?: string;
  isStationView?: boolean;
  onReset?: () => void;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ 
  data, 
  title = "未来24小时功率预测 (5分钟级)", 
  subTitle = "Fudan-Dali-Model V2.1",
  isStationView = false,
  onReset
}) => {
  return (
    <div className="w-full h-full bg-grid-800 border border-grid-700 rounded-lg p-4 shadow-lg flex flex-col">
      <div className="flex justify-between items-center mb-4 shrink-0">
        <div className="flex items-center gap-3">
          {isStationView && (
            <button 
              onClick={onReset}
              className="p-1.5 rounded-full bg-grid-700 hover:bg-grid-600 text-slate-300 transition-colors"
              title="返回全网总览"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </button>
          )}
          <div>
            <h3 className="text-white font-semibold text-lg flex items-center gap-2">
              <svg className={`w-5 h-5 ${isStationView ? 'text-emerald-400' : 'text-grid-accent'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isStationView ? (
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                ) : (
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                )}
              </svg>
              {title}
            </h3>
            <span className="text-xs text-slate-400 bg-grid-900 px-2 py-0.5 rounded border border-grid-700 inline-block mt-1">{subTitle}</span>
          </div>
        </div>
      </div>
      
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSolar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorWind" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="time" stroke="#94a3b8" tick={{fontSize: 11}} interval={23} />
            <YAxis stroke="#94a3b8" unit=" MW" tick={{fontSize: 11}} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
              itemStyle={{ color: '#e2e8f0' }}
              labelFormatter={(label) => `时间: ${label}`}
              formatter={(value: number, name: string) => [
                `${value} MW`, 
                name === 'solarMW' ? '光伏出力' : name === 'windMW' ? '风电出力' : name
              ]}
            />
            <Legend verticalAlign="top" height={36} formatter={(value) => value === 'solarMW' ? '光伏 (Solar)' : '风电 (Wind)'} />
            <Area type="monotone" dataKey="solarMW" stackId="1" stroke="#fbbf24" fill="url(#colorSolar)" name="solarMW" animationDuration={1000} />
            <Area type="monotone" dataKey="windMW" stackId="1" stroke="#0ea5e9" fill="url(#colorWind)" name="windMW" animationDuration={1000} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const GridEconomicsChart: React.FC<{data: PowerDataPoint[]}> = ({ data }) => {
  return (
    <div className="w-full h-full bg-grid-800 border border-grid-700 rounded-lg p-4 shadow-lg flex flex-col">
      <div className="mb-4">
        <h3 className="text-white font-semibold text-lg flex items-center gap-2">
          <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          电网负荷与交易电价走势
        </h3>
        <span className="text-xs text-slate-400 bg-grid-900 px-2 py-0.5 rounded border border-grid-700 inline-block mt-1">市场化实时出清预测</span>
      </div>
      
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="time" stroke="#94a3b8" tick={{fontSize: 11}} interval={23} />
            <YAxis yAxisId="left" stroke="#94a3b8" unit=" MW" tick={{fontSize: 11}} orientation="left" />
            <YAxis yAxisId="right" stroke="#a78bfa" unit=" ¥" tick={{fontSize: 11}} orientation="right" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
              labelFormatter={(label) => `时间: ${label}`}
            />
            <Legend verticalAlign="top" height={36} />
            <Area 
              yAxisId="left" 
              type="monotone" 
              dataKey="loadMW" 
              name="电网总负荷" 
              stroke="#6366f1" 
              fill="#6366f1" 
              fillOpacity={0.1} 
              animationDuration={1000} 
            />
            <Line 
              yAxisId="right" 
              type="monotone" 
              dataKey="price" 
              name="实时电价 (元/MWh)" 
              stroke="#a78bfa" 
              strokeWidth={3} 
              dot={false} 
              animationDuration={1000} 
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
