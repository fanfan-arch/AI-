
import React, { useState } from 'react';
import { AppConfig } from '../types';
import { chatWithAI } from '../services/geminiService';

interface AssistantProps {
  config: AppConfig;
}

export const DispatcherAssistant: React.FC<AssistantProps> = ({ config }) => {
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    { role: 'ai', text: '您好，调度员。我是大理电网AI大脑，已实时接入物理反演模型。有什么需要协助决策的吗？' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input || loading) return;
    if (!config.apiKey) {
      alert('请先在设置中配置 API Key');
      return;
    }
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const responseText = await chatWithAI(config, messages, userMsg);
      setMessages(prev => [...prev, { role: 'ai', text: responseText || '未返回有效信息' }]);
    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'ai', text: `引擎报错: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-grid-800 border border-grid-700 rounded-lg flex flex-col h-[400px] shadow-2xl relative overflow-hidden group">
      <div className="p-3 border-b border-grid-700 bg-grid-900/80 flex items-center justify-between">
        <span className="flex items-center gap-2 text-[10px] font-bold text-grid-accent uppercase tracking-widest">
           <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
           AI 指挥中枢 // {config.provider.toUpperCase()}
        </span>
        <span className="text-[9px] text-slate-600 font-mono">{config.model}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth custom-scrollbar bg-gradient-to-b from-grid-800 to-grid-900/50">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-xl text-xs leading-relaxed ${m.role === 'user' ? 'bg-grid-accent text-white shadow-lg' : 'bg-grid-700 text-slate-200 border border-slate-600'}`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="text-[10px] text-slate-500 italic px-2">AI 正在调度逻辑校核...</div>}
      </div>
      <div className="p-3 border-t border-grid-700 bg-grid-900/50 flex gap-2">
        <input 
          value={input} 
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder={`询问 ${config.provider} 调度逻辑...`} 
          className="flex-1 bg-grid-800 border border-grid-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-grid-accent transition-all"
        />
        <button onClick={handleSend} disabled={loading} className="bg-grid-accent hover:bg-sky-400 p-2 rounded-lg text-white disabled:opacity-50 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
        </button>
      </div>
    </div>
  );
};
