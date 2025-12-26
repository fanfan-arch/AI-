
import React from 'react';
import { PowerStation, DispatchStrategy } from '../types';

interface GridAnalysisProps {
  stations: PowerStation[];
  dispatch: DispatchStrategy | null;
  onSelectStation?: (station: PowerStation) => void;
  selectedStationId?: string | null;
}

export const GridAnalysis: React.FC<GridAnalysisProps> = ({ 
  stations, 
  dispatch, 
  onSelectStation,
  selectedStationId 
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
      {/* 实时场站列表 & N-1模拟 */}
      <div className="bg-grid-800 border border-grid-700 rounded-lg overflow-hidden flex flex-col h-[600px] shadow-lg">
        <div className="p-4 border-b border-grid-700 bg-grid-900/50 flex justify-between items-center">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            全网运行监控 (点击模拟跳闸)
          </h3>
        </div>
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          <table className="w-full text-xs text-left">
            <thead className="text-[10px] text-slate-500 uppercase bg-grid-900/80 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3">场站</th>
                <th className="px-2 py-3">状态</th>
                <th className="px-3 py-3 text-right">实时出力</th>
                <th className="px-3 py-3 text-right">备用率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {stations.map((s, idx) => (
                <tr 
                  key={idx} 
                  onClick={() => onSelectStation && onSelectStation(s)}
                  className={`cursor-pointer hover:bg-slate-700/20 transition-all ${s.isFault ? 'bg-rose-900/20 border-l-4 border-l-rose-500' : 'border-l-4 border-l-transparent'}`}
                >
                  <td className="px-4 py-3 font-medium text-slate-200 flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${s.isFault ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                    {s.name}
                  </td>
                  <td className="px-2 py-3 uppercase text-[9px]">
                    <span className={`px-1.5 py-0.5 rounded ${s.isFault ? 'bg-rose-900 text-rose-300' : 'bg-grid-900 text-slate-400'}`}>
                      {s.isFault ? '已跳闸 (Fault)' : '在线 (Normal)'}
                    </span>
                  </td>
                  <td className={`px-3 py-3 text-right font-mono ${s.isFault ? 'text-slate-600 line-through' : 'text-emerald-400'}`}>
                    {s.isFault ? '0.0' : s.currentOutputMW.toFixed(1)} MW
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="w-12 ml-auto h-1 bg-slate-700 rounded-full">
                       <div className="bg-grid-accent h-full rounded-full" style={{width: `${s.efficiency}%`}}></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI 自动化调度预案 (Action Chain) */}
      <div className="bg-grid-800 border border-grid-700 rounded-lg flex flex-col h-[600px] shadow-lg">
        <div className="p-4 border-b border-grid-700 bg-grid-900/50 flex justify-between items-center">
          <h3 className="font-semibold text-rose-400 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            自动调度决策链 (AI Commands)
          </h3>
        </div>
        <div className="p-5 flex-1 overflow-y-auto custom-scrollbar">
          {!dispatch ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 italic gap-2">
              <span className="w-8 h-8 border-2 border-slate-700 border-t-grid-accent rounded-full animate-spin"></span>
              等待电网态势感知...
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-grid-900/80 p-4 rounded-lg border-l-4 border-l-grid-accent">
                <div className="text-[10px] text-grid-accent font-bold mb-1">态势评估</div>
                <p className="text-sm text-slate-200 leading-relaxed">{dispatch.scenario}</p>
              </div>
              
              <div className="space-y-3">
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest border-b border-grid-700 pb-1 flex justify-between">
                  <span>待下达指令链</span>
                  <span className="text-rose-400">风险: {dispatch.riskLevel}</span>
                </div>
                {dispatch.actions.map((act, idx) => (
                  <div key={idx} className="group flex flex-col gap-2 bg-grid-900/40 p-4 rounded-lg border border-grid-700/50 hover:border-grid-accent/50 transition-all">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded bg-grid-800 flex items-center justify-center text-[10px] text-grid-accent border border-grid-700">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-100">{act.cmd}</span>
                      <button className="ml-auto opacity-0 group-hover:opacity-100 bg-emerald-600 hover:bg-emerald-500 text-[10px] px-2 py-1 rounded text-white transition-all">确认执行</button>
                    </div>
                    <div className="text-[10px] text-slate-500 pl-9 italic">依据: {act.reason}</div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-grid-700 text-[10px] text-slate-600">
                AI 调度引擎：Fudan-Dali Physics V3.1 // 已对齐 50 年历史经验
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
