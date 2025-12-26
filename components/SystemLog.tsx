import React, { useEffect, useRef } from 'react';
import { TrainingLog } from '../types';

interface SystemLogProps {
  logs: TrainingLog[];
}

export const SystemLog: React.FC<SystemLogProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-grid-800 border border-grid-700 rounded-lg p-4 h-64 flex flex-col font-mono text-sm shadow-inner">
      <h3 className="text-grid-accent font-bold mb-2 flex items-center">
        <span className="w-2 h-2 bg-grid-accent rounded-full mr-2 animate-pulse"></span>
        系统内核日志 // KERNEL_LOG
      </h3>
      <div className="flex-1 overflow-y-auto space-y-1 pr-2" ref={scrollRef}>
        {logs.length === 0 && <span className="text-gray-500 italic">系统就绪，等待指令...</span>}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2">
            <span className="text-slate-600 text-xs shrink-0 select-none">[{log.timestamp}]</span>
            <span className={`
              break-words
              ${log.status === 'processing' ? 'text-yellow-400' : ''}
              ${log.status === 'completed' ? 'text-emerald-400' : ''}
              ${log.status === 'error' ? 'text-red-400' : ''}
              ${log.status === 'pending' ? 'text-gray-400' : ''}
            `}>
              {log.status === 'processing' && '> '}
              {log.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};