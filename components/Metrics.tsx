
import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  colorClass?: string;
  subValue?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, unit, icon, colorClass = "text-white", subValue }) => (
  <div className="bg-grid-800 border border-grid-700 rounded-lg p-4 flex items-start justify-between hover:border-grid-accent transition-colors shadow-sm relative overflow-hidden group h-28">
    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full -mr-8 -mt-8 pointer-events-none"></div>
    <div className="z-10 relative flex flex-col justify-between h-full">
      <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{label}</p>
      <div>
        <div className={`text-2xl font-bold ${colorClass} font-mono tracking-tight`}>
          {value} <span className="text-sm text-slate-500 font-normal font-sans ml-0.5">{unit}</span>
        </div>
        {subValue && <div className="text-xs text-slate-500 mt-1">{subValue}</div>}
      </div>
    </div>
    <div className="text-slate-500 opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">{icon}</div>
  </div>
);

interface MetricsGridProps {
  totalCapacity: number;
  peakPrediction: number;
  currentRealtimePower: number;
  currentPrice?: number;
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ 
  totalCapacity, 
  peakPrediction, 
  currentRealtimePower,
  currentPrice 
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
       <MetricCard 
        label="预测总出力" 
        value={currentRealtimePower > 0 ? currentRealtimePower.toFixed(1) : '--'} 
        unit="MW"
        colorClass="text-emerald-400"
        subValue="实时对齐24h预测曲线"
        icon={<svg className="w-6 h-6 animate-pulse-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
      />
      <MetricCard 
        label="预测负荷" 
        value={peakPrediction.toLocaleString()} 
        unit="MW"
        colorClass="text-yellow-400"
        subValue="大理州全网预测"
        icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>}
      />
       <MetricCard 
        label="实时市场电价" 
        value={currentPrice ? currentPrice.toFixed(0) : '--'} 
        unit="元"
        colorClass="text-purple-400"
        subValue="预测实时出清价 (MWh)"
        icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
      />
       <MetricCard 
        label="电网新能源率" 
        value={totalCapacity > 0 && currentRealtimePower > 0 ? ((currentRealtimePower / totalCapacity) * 100).toFixed(1) : '0.0'} 
        unit="%"
        colorClass={currentRealtimePower / totalCapacity > 0.8 ? "text-orange-400" : "text-slate-200"}
        subValue={`接入装机: ${totalCapacity} MW`}
        icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
      />
    </div>
  );
};
