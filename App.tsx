
import React, { useState, useEffect, useCallback } from 'react';
import { generateForecast, generateDispatcherDecision } from './services/geminiService';
import { PowerDataPoint, SystemStatus, TrainingLog, WeatherDetailed, PowerStation, DispatchStrategy, AppConfig } from './types';
import { SystemLog } from './components/SystemLog';
import { ForecastChart, GridEconomicsChart } from './components/Charts';
import { MetricsGrid } from './components/Metrics';
import { GridAnalysis } from './components/GridAnalysis';
import { WeatherPanel } from './components/WeatherPanel';
import { CalibrationLab } from './components/CalibrationLab';
import { DispatcherAssistant } from './components/DispatcherAssistant';
import { SettingsModal } from './components/SettingsModal';

const App: React.FC = () => {
  const [status, setStatus] = useState<SystemStatus>(SystemStatus.IDLE);
  const [logs, setLogs] = useState<TrainingLog[]>([]);
  const [forecastData, setForecastData] = useState<PowerDataPoint[]>([]);
  const [weather, setWeather] = useState<WeatherDetailed | null>(null);
  const [stations, setStations] = useState<PowerStation[]>([]);
  const [dispatch, setDispatch] = useState<DispatchStrategy | null>(null);
  
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showCalibration, setShowCalibration] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isCalibrated, setIsCalibrated] = useState(false);
  const [currentPoint, setCurrentPoint] = useState<PowerDataPoint | null>(null);

  // 初始化配置：从 localStorage 读取，支持明文 Key
  const [config, setConfig] = useState<AppConfig>(() => {
    const saved = localStorage.getItem('dali_grid_config_v2');
    return saved ? JSON.parse(saved) : {
      provider: 'google',
      apiKey: process.env.API_KEY || '',
      baseUrl: '',
      model: 'gemini-3-flash-preview'
    };
  });

  useEffect(() => {
    localStorage.setItem('dali_grid_config_v2', JSON.stringify(config));
  }, [config]);

  const addLog = (message: string, logStatus: TrainingLog['status'] = 'processing') => {
    setLogs(prev => [...prev, {
      id: Date.now() + Math.random(),
      message,
      status: logStatus,
      timestamp: new Date().toLocaleTimeString('zh-CN', {hour12: false})
    }]);
  };

  const startSimulation = useCallback(async () => {
    if (!config.apiKey) {
      addLog("错误: 未配置 API Key，请点击设置按钮进行配置。", "error");
      setShowSettings(true);
      return;
    }

    setStatus(SystemStatus.FORECASTING);
    addLog(`调度引擎启动: [${config.provider} / ${config.model}]...`, "pending");
    
    try {
      const result = await generateForecast(config, selectedDate);
      setForecastData(result.forecast);
      setWeather(result.summary);
      setStations(result.stations.map((s: any) => ({ ...s, currentOutputMW: 0, efficiency: 0 })));
      
      const initialDispatch = await generateDispatcherDecision(config, { 
        forecast: result.forecast, 
        stations: result.stations 
      });
      setDispatch(initialDispatch);

      setStatus(SystemStatus.READY);
      addLog(`全网监控已同步。AI 供应商: ${config.provider}`, "completed");
    } catch (e: any) {
      addLog(`核心故障: ${e.message}`, "error");
      setStatus(SystemStatus.ERROR);
    }
  }, [config, selectedDate]);

  const simulateFault = async (station: PowerStation) => {
    if (status !== SystemStatus.READY) return;

    setStations(prev => prev.map(s => s.id === station.id ? { ...s, isFault: !s.isFault } : s));
    const event = `紧急：${station.name} 发生 ${station.isFault ? '恢复' : '跳闸'}！自动触发 N-1 安全校核。`;
    addLog(event, station.isFault ? 'completed' : 'alert');
    
    try {
      const newDecision = await generateDispatcherDecision(config, { 
        forecast: forecastData, 
        stations: stations.map(s => s.id === station.id ? { ...s, isFault: !s.isFault } : s),
        faultInfo: event
      });
      setDispatch(newDecision);
    } catch (e) {
      addLog("调度决策链更新失败", "error");
    }
  };

  useEffect(() => {
    if (status !== SystemStatus.READY || forecastData.length === 0) return;
    const interval = setInterval(() => {
      const h = new Date().getHours();
      const m = Math.floor(new Date().getMinutes() / 5) * 5;
      const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const point = forecastData.find(p => p.time.startsWith(timeStr)) || forecastData[0];
      setCurrentPoint(point);
      
      setStations(prev => prev.map(s => ({
        ...s,
        currentOutputMW: s.isFault ? 0 : s.capacityMW * (point.solarMW / 500 + Math.random() * 0.1),
        efficiency: s.isFault ? 0 : Math.round(Math.random() * 40 + 60)
      })));
    }, 5000);
    return () => clearInterval(interval);
  }, [status, forecastData]);

  return (
    <div className="min-h-screen bg-grid-900 text-slate-50 p-6 md:p-8 font-sans selection:bg-grid-accent selection:text-white">
      {showSettings && (
        <SettingsModal 
          config={config} 
          onUpdate={setConfig} 
          onClose={() => setShowSettings(false)} 
        />
      )}
      
      {showCalibration && (
        <CalibrationLab 
          onClose={() => setShowCalibration(false)} 
          onComplete={() => { 
            setIsCalibrated(true); 
            setShowCalibration(false); 
            setTimeout(() => startSimulation(), 500); 
          }} 
        />
      )}

      <header className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between border-b border-grid-700 pb-6 gap-4">
        <div className="flex items-center gap-6">
          <div>
            <h1 className="text-3xl font-black bg-gradient-to-r from-grid-accent via-sky-400 to-emerald-400 bg-clip-text text-transparent tracking-tighter">
              DALI-GRID AI 调度指挥中心
            </h1>
            <div className="flex gap-4 mt-2">
              <span className={`text-[10px] font-bold flex items-center gap-1 ${isCalibrated ? 'text-emerald-400' : 'text-slate-500'}`}>
                <span className={`w-2 h-2 rounded-full ${isCalibrated ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-slate-700'}`}></span>
                物理反演: {isCalibrated ? '已对齐' : '未校准'}
              </span>
              <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono uppercase">
                Provider: {config.provider} // {currentPoint?.frequency || '50.00'} Hz
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2.5 bg-grid-800 border border-grid-700 hover:border-grid-accent rounded-xl text-slate-400 hover:text-grid-accent transition-all group relative"
            title="AI 枢纽配置"
          >
            <svg className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.370 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            {!config.apiKey && <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full"></span>}
          </button>
          
          <div className="h-8 w-px bg-grid-700 mx-2"></div>

          <button 
            onClick={() => setShowCalibration(true)}
            className="px-4 py-2 bg-purple-900/40 border border-purple-700/50 hover:border-purple-500 rounded-xl text-xs font-bold text-purple-300 transition-all flex items-center gap-2"
          >
            <span className="w-2 h-2 bg-purple-500 rounded-full animate-ping"></span>
            物理实验室
          </button>

          <div className="flex bg-grid-800 rounded-xl p-1 border border-grid-700">
             <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="bg-transparent text-xs text-slate-300 px-3 py-1.5 focus:outline-none" />
          </div>

          <button onClick={startSimulation} className="bg-grid-accent px-6 py-2.5 rounded-xl text-xs font-bold hover:brightness-110 shadow-lg shadow-grid-accent/20 transition-all active:scale-95">
            启动实时监控
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">
          <MetricsGrid 
            totalCapacity={stations.reduce((a,b)=>a+b.capacityMW, 0) || 2400} 
            peakPrediction={forecastData.reduce((max, p) => Math.max(max, p.loadMW), 0) || 1200} 
            currentRealtimePower={stations.reduce((sum, s) => sum + s.currentOutputMW, 0)}
            currentPrice={currentPoint?.price}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[350px]">
            <ForecastChart data={forecastData} subTitle={`${config.provider.toUpperCase()} Brain v1.0`} />
            <GridEconomicsChart data={forecastData} />
          </div>
          <GridAnalysis 
            stations={stations} 
            dispatch={dispatch} 
            onSelectStation={simulateFault}
          />
        </div>

        <div className="xl:col-span-4 space-y-6 flex flex-col">
          <DispatcherAssistant config={config} />
          <div className="mt-6 flex-1">
            <SystemLog logs={logs} />
          </div>
          <div className="mt-6">
            <WeatherPanel weather={weather} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
