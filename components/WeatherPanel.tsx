
import React, { useState } from 'react';
import { WeatherDetailed } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

interface WeatherPanelProps {
  weather: WeatherDetailed | null;
}

export const WeatherPanel: React.FC<WeatherPanelProps> = ({ weather }) => {
  const [chartMode, setChartMode] = useState<'thermal' | 'air' | 'water'>('thermal');

  if (!weather) {
    return (
      <div className="bg-grid-800 border border-grid-700 rounded-lg p-6 h-full flex items-center justify-center text-slate-500">
        <div className="text-center">
          <svg className="w-10 h-10 mx-auto mb-3 opacity-30 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>
          等待环境监测数据同步...
        </div>
      </div>
    );
  }

  const renderChart = () => {
    const data = weather.trend1h || [];
    
    // Common chart props
    const commonProps = {
      data,
      margin: { top: 10, right: 10, left: -20, bottom: 0 }
    };

    if (chartMode === 'thermal') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="gradIrr" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="time" tick={{fontSize: 10, fill: '#94a3b8'}} interval={2} />
            <YAxis yAxisId="left" tick={{fontSize: 10, fill: '#fbbf24'}} label={{ value: '℃', position: 'insideTopLeft', fill: '#f87171', fontSize: 10 }} />
            <YAxis yAxisId="right" orientation="right" tick={{fontSize: 10, fill: '#fbbf24'}} label={{ value: 'W/m²', position: 'insideTopRight', fill: '#fbbf24', fontSize: 10 }} />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }} />
            <Legend verticalAlign="top" height={20} iconSize={10} wrapperStyle={{fontSize: '11px'}}/>
            <Line yAxisId="left" type="monotone" dataKey="temperature" name="气温 (°C)" stroke="#f87171" strokeWidth={2} dot={false} />
            <Area yAxisId="right" type="monotone" dataKey="irradiance" name="辐照度 (W/m²)" stroke="#fbbf24" fill="url(#gradIrr)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    if (chartMode === 'air') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="time" tick={{fontSize: 10, fill: '#94a3b8'}} interval={2} />
            <YAxis yAxisId="left" tick={{fontSize: 10, fill: '#60a5fa'}} label={{ value: 'm/s', position: 'insideTopLeft', fill: '#60a5fa', fontSize: 10 }} />
            <YAxis yAxisId="right" orientation="right" domain={['auto', 'auto']} tick={{fontSize: 10, fill: '#a78bfa'}} label={{ value: 'hPa', position: 'insideTopRight', fill: '#a78bfa', fontSize: 10 }} />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }} />
            <Legend verticalAlign="top" height={20} iconSize={10} wrapperStyle={{fontSize: '11px'}}/>
            <Line yAxisId="left" type="monotone" dataKey="windSpeed" name="风速 (m/s)" stroke="#60a5fa" strokeWidth={2} dot={false} />
            <Line yAxisId="right" type="monotone" dataKey="pressure" name="气压 (hPa)" stroke="#a78bfa" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      );
    }

    if (chartMode === 'water') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart {...commonProps}>
             <defs>
              <linearGradient id="gradHum" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="time" tick={{fontSize: 10, fill: '#94a3b8'}} interval={2} />
            <YAxis yAxisId="left" tick={{fontSize: 10, fill: '#34d399'}} unit="%" />
            <YAxis yAxisId="right" orientation="right" tick={{fontSize: 10, fill: '#ffffff'}} unit="mm" />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }} />
            <Legend verticalAlign="top" height={20} iconSize={10} wrapperStyle={{fontSize: '11px'}}/>
            <Area yAxisId="left" type="monotone" dataKey="humidity" name="湿度 (%)" stroke="#34d399" fill="url(#gradHum)" strokeWidth={2} />
            <Area yAxisId="left" type="monotone" dataKey="cloudCover" name="云量 (%)" stroke="#94a3b8" fill="#94a3b8" strokeOpacity={0.5} fillOpacity={0.1} />
            <Line yAxisId="right" type="step" dataKey="precipitation" name="降水 (mm)" stroke="#ffffff" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      );
    }
  };

  const WeatherItem = ({ label, value, unit, icon, color = "text-white" }: any) => (
    <div className="bg-grid-900/50 rounded p-2 border border-grid-700/50 flex flex-col justify-between">
      <div className="text-[10px] text-slate-400 flex justify-between items-center">
        {label}
        <span className="opacity-50">{icon}</span>
      </div>
      <div className={`text-lg font-mono font-bold leading-none mt-1 ${color}`}>
        {value} <span className="text-[10px] text-slate-500 font-sans font-normal">{unit}</span>
      </div>
    </div>
  );

  return (
    <div className="bg-grid-800 border border-grid-700 rounded-lg p-0 flex flex-col h-full overflow-hidden shadow-lg">
      {/* Real-time Grid */}
      <div className="p-4 bg-grid-800 z-10">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>
            实时环境监测 (Real-time)
          </h3>
          <span className="text-[10px] text-slate-400 bg-grid-900 px-1.5 py-0.5 rounded border border-grid-700">{weather.condition}</span>
        </div>
        
        <div className="grid grid-cols-4 gap-2 mb-2">
           <div className="col-span-2 bg-grid-900/80 rounded p-2 border border-grid-700 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400">气温范围 (Min/Max)</div>
                <div className="text-xl font-bold text-slate-100 mt-1">
                  {weather.minTemp}° <span className="text-slate-500 text-sm">~</span> {weather.maxTemp}°
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400">当前</div>
                <div className="text-xl font-bold text-orange-400">{weather.temperature}°</div>
              </div>
           </div>
           <WeatherItem label="空气质量" value={weather.aqi} unit="AQI" color={weather.aqi < 50 ? "text-green-400" : "text-yellow-400"} />
           <WeatherItem label="降水量" value={weather.precipitation} unit="mm" color="text-blue-300" />
        </div>

        <div className="grid grid-cols-4 gap-2">
          <WeatherItem label="风速" value={weather.windSpeed} unit="m/s" color="text-sky-300" />
          <WeatherItem label="风向" value={weather.windDirection} unit="" color="text-sky-300" />
          <WeatherItem label="辐照度" value={weather.irradiance} unit="W/m²" color="text-yellow-400" />
          <WeatherItem label="湿度" value={weather.humidity} unit="%" color="text-emerald-300" />
          <WeatherItem label="气压" value={weather.pressure} unit="hPa" color="text-purple-300" />
          <WeatherItem label="云量" value={weather.cloudCover} unit="%" color="text-slate-300" />
        </div>
      </div>

      {/* Trend Chart */}
      <div className="flex-1 bg-grid-900/30 border-t border-grid-700 flex flex-col min-h-0">
        <div className="px-4 py-2 border-b border-grid-700/50 flex justify-between items-center">
          <h4 className="text-xs text-slate-400 font-medium">未来1小时微气象趋势 (1h Trend)</h4>
          <div className="flex bg-grid-900 rounded p-0.5">
            <button 
              onClick={() => setChartMode('thermal')}
              className={`px-2 py-0.5 text-[10px] rounded transition-colors ${chartMode === 'thermal' ? 'bg-grid-700 text-orange-300' : 'text-slate-500 hover:text-slate-300'}`}
            >光热</button>
            <button 
              onClick={() => setChartMode('air')}
              className={`px-2 py-0.5 text-[10px] rounded transition-colors ${chartMode === 'air' ? 'bg-grid-700 text-blue-300' : 'text-slate-500 hover:text-slate-300'}`}
            >风压</button>
            <button 
              onClick={() => setChartMode('water')}
              className={`px-2 py-0.5 text-[10px] rounded transition-colors ${chartMode === 'water' ? 'bg-grid-700 text-emerald-300' : 'text-slate-500 hover:text-slate-300'}`}
            >水气</button>
          </div>
        </div>
        <div className="flex-1 w-full min-h-0 p-2">
           {renderChart()}
        </div>
      </div>
    </div>
  );
};
