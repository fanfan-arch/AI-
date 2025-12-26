
import React, { useState } from 'react';
import { AppConfig } from '../types';

interface SettingsModalProps {
  config: AppConfig;
  onUpdate: (config: AppConfig) => void;
  onClose: () => void;
}

const PROVIDER_DEFAULTS = {
  google: { baseUrl: '', model: 'gemini-3-flash-preview' },
  deepseek: { baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat' },
  qwen: { baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' }
};

export const SettingsModal: React.FC<SettingsModalProps> = ({ config, onUpdate, onClose }) => {
  const [localConfig, setLocalConfig] = useState<AppConfig>(config);

  const handleProviderChange = (provider: AppConfig['provider']) => {
    setLocalConfig({
      ...localConfig,
      provider,
      baseUrl: PROVIDER_DEFAULTS[provider].baseUrl,
      model: PROVIDER_DEFAULTS[provider].model
    });
  };

  const save = () => {
    onUpdate(localConfig);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-grid-800 border border-grid-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-grid-700 flex justify-between items-center bg-grid-900/40">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-grid-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            AI 引擎枢纽配置
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">供应商</label>
              <select 
                value={localConfig.provider}
                onChange={(e) => handleProviderChange(e.target.value as any)}
                className="w-full bg-grid-900 border border-grid-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-grid-accent"
              >
                <option value="google">Google Gemini</option>
                <option value="deepseek">DeepSeek (OpenAI 兼容)</option>
                <option value="qwen">阿里通义千问 (OpenAI 兼容)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">模型名称</label>
              <input 
                type="text"
                value={localConfig.model}
                onChange={(e) => setLocalConfig({...localConfig, model: e.target.value})}
                className="w-full bg-grid-900 border border-grid-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-grid-accent"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">API Key (明文存储)</label>
            <input 
              type="text" 
              value={localConfig.apiKey}
              onChange={(e) => setLocalConfig({...localConfig, apiKey: e.target.value})}
              placeholder="输入您的 API 密钥..."
              className="w-full bg-grid-900 border border-grid-700 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-grid-accent"
            />
          </div>

          {localConfig.provider !== 'google' && (
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Base URL</label>
              <input 
                type="text" 
                value={localConfig.baseUrl}
                onChange={(e) => setLocalConfig({...localConfig, baseUrl: e.target.value})}
                placeholder="https://api.example.com/v1"
                className="w-full bg-grid-900 border border-grid-700 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-grid-accent"
              />
            </div>
          )}

          <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl">
            <div className="flex gap-3">
              <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              <p className="text-[10px] text-amber-200 leading-relaxed">
                注意：您的 API Key 将以明文形式存储在浏览器本地存储（LocalStorage）中。请确保在受信任的个人设备上使用。支持 DeepSeek、阿里云等所有提供 OpenAI 兼容接口的服务商。
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 bg-grid-900/40 border-t border-grid-700 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white text-xs font-bold transition-all">取消</button>
          <button 
            onClick={save}
            className="px-6 py-2 bg-grid-accent hover:bg-sky-400 text-white rounded-lg text-xs font-bold transition-all shadow-lg shadow-grid-accent/20"
          >
            保存配置并应用
          </button>
        </div>
      </div>
    </div>
  );
};
