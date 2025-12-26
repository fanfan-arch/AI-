
import React, { useState, useEffect, useRef } from 'react';
import { CalibrationStep, CalibrationStats } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface CalibrationLabProps {
  onClose: () => void;
  onComplete: () => void;
}

export const CalibrationLab: React.FC<CalibrationLabProps> = ({ onClose, onComplete }) => {
  const [step, setStep] = useState<CalibrationStep>('UPLOAD');
  const [stats, setStats] = useState<CalibrationStats>({
    dataPointsGenerated: 0,
    currentYear: 1974,
    trainingEpoch: 0,
    trainingLoss: 0.85,
    accuracy: 65.4
  });
  const [logs, setLogs] = useState<string[]>([]);
  const [lossHistory, setLossHistory] = useState<{epoch: number, loss: number}[]>([]);

  const addLog = (msg: string) => setLogs(prev => [...prev.slice(-6), `> ${msg}`]);

  // Step 1: Upload Simulation
  const handleUpload = () => {
    addLog("检测到本地数据文件: dali_20231115_raw.csv");
    addLog("解析中... 发现 288 个5分钟级实测点");
    setTimeout(() => {
      addLog("数据校验通过。开始物理反演...");
      setStep('PHYSICS_AUGMENTATION');
    }, 1500);
  };

  // Step 2: Physics Augmentation Loop
  useEffect(() => {
    if (step === 'PHYSICS_AUGMENTATION') {
      const interval = setInterval(() => {
        setStats(prev => {
          const nextYear = prev.currentYear + 1;
          // 50 years * 365 days * 288 points = ~5,256,000 points
          const pointsPerYear = 105120; 
          
          if (nextYear > 2024) {
            clearInterval(interval);
            setTimeout(() => setStep('TRAINING'), 1000);
            return prev;
          }

          addLog(`正在回放 ${prev.currentYear} 年气象场... 生成虚拟功率数据`);
          return {
            ...prev,
            currentYear: nextYear,
            dataPointsGenerated: prev.dataPointsGenerated + pointsPerYear
          };
        });
      }, 100); // Fast forward 50 years
      return () => clearInterval(interval);
    }
  }, [step]);

  // Step 3: Training Loop
  useEffect(() => {
    if (step === 'TRAINING') {
      addLog("初始化 Fudan-Dali-Net 权重...");
      addLog("加载 500万+ 条增强数据到显存...");
      
      const interval = setInterval(() => {
        setStats(prev => {
          const nextEpoch = prev.trainingEpoch + 1;
          // Simulate Loss Decay
          const decay = Math.exp(-nextEpoch / 15);
          const newLoss = 0.05 + 0.8 * decay + (Math.random() * 0.02);
          const newAcc = 99 - (newLoss * 40);

          if (nextEpoch > 50) {
            clearInterval(interval);
            addLog("训练完成。模型参数已更新。");
            setTimeout(() => setStep('COMPLETE'), 1000);
            return prev;
          }

          setLossHistory(h => [...h, { epoch: nextEpoch, loss: newLoss }]);
          return {
            ...prev,
            trainingEpoch: nextEpoch,
            trainingLoss: newLoss,
            accuracy: newAcc
          };
        });
      }, 150); // Training speed
      return () => clearInterval(interval);
    }
  }, [step]);

  return (
    <div className="fixed inset-0 bg-grid-900/95 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-grid-800 border border-grid-700 rounded-xl w-full max-w-5xl h-[600px] shadow-2xl flex overflow-hidden relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white z-10">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        {/* Sidebar Status */}
        <div className="w-1/3 bg-grid-900/50 border-r border-grid-700 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <span className="text-grid-accent">AI</span> 模型实验室
            </h2>
            <p className="text-slate-400 text-sm mb-8">物理引导的小样本学习引擎</p>

            <div className="space-y-6">
              <div className={`transition-all duration-500 ${step === 'UPLOAD' ? 'opacity-100 scale-105' : 'opacity-50'}`}>
                <div className="text-xs text-slate-500 uppercase mb-1">Step 1</div>
                <div className="font-semibold text-white">单日实测数据导入</div>
                <div className="text-xs text-slate-400">Dali_20231115.csv (288 Points)</div>
              </div>
              
              <div className={`transition-all duration-500 ${step === 'PHYSICS_AUGMENTATION' ? 'opacity-100 scale-105 text-grid-accent' : 'opacity-50'}`}>
                <div className="text-xs text-slate-500 uppercase mb-1">Step 2</div>
                <div className="font-semibold">50年物理反演增强</div>
                <div className="text-xs text-slate-400">Using ERA5 Reanalysis (1974-2024)</div>
              </div>

              <div className={`transition-all duration-500 ${step === 'TRAINING' ? 'opacity-100 scale-105 text-yellow-400' : 'opacity-50'}`}>
                <div className="text-xs text-slate-500 uppercase mb-1">Step 3</div>
                <div className="font-semibold">全量数据二次训练</div>
                <div className="text-xs text-slate-400">Finetuning Fudan-Dali-Net</div>
              </div>
            </div>
          </div>

          <div className="bg-black/40 rounded p-3 font-mono text-xs text-green-400 h-32 overflow-hidden flex flex-col-reverse">
            {logs.map((log, i) => <div key={i}>{log}</div>)}
          </div>
        </div>

        {/* Main Visualizer */}
        <div className="flex-1 p-8 flex flex-col">
          {step === 'UPLOAD' && (
            <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-grid-700 rounded-lg bg-grid-800/50 hover:bg-grid-700/30 transition-colors cursor-pointer" onClick={handleUpload}>
              <div className="w-20 h-20 bg-grid-700 rounded-full flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-grid-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              </div>
              <h3 className="text-xl font-medium text-white">上传单日实测数据</h3>
              <p className="text-slate-400 mt-2">点击加载 dali_20231115_raw.csv (保密数据)</p>
            </div>
          )}

          {step === 'PHYSICS_AUGMENTATION' && (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="text-6xl font-mono font-bold text-grid-accent tabular-nums mb-2">
                {stats.currentYear}
              </div>
              <div className="text-slate-400 mb-8">正在回放气象历史...</div>
              
              <div className="w-full max-w-md">
                <div className="flex justify-between text-sm text-slate-300 mb-1">
                  <span>数据生成量</span>
                  <span>{stats.dataPointsGenerated.toLocaleString()} / 5,256,000</span>
                </div>
                <div className="h-4 bg-grid-900 rounded-full overflow-hidden border border-grid-700">
                  <div 
                    className="h-full bg-grid-accent transition-all duration-75 ease-linear"
                    style={{ width: `${(stats.dataPointsGenerated / 5256000) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-md">
                <div className="bg-grid-900 p-4 rounded border border-grid-700 text-center">
                  <div className="text-xs text-slate-500">物理约束检查</div>
                  <div className="text-emerald-400 font-bold">Pass</div>
                </div>
                <div className="bg-grid-900 p-4 rounded border border-grid-700 text-center">
                  <div className="text-xs text-slate-500">地理映射</div>
                  <div className="text-blue-400 font-bold">Done</div>
                </div>
              </div>
            </div>
          )}

          {step === 'TRAINING' && (
            <div className="flex-1 flex flex-col">
               <div className="flex justify-between items-end mb-4">
                 <div>
                   <h3 className="text-white text-lg font-bold">训练 Loss 曲线</h3>
                   <div className="text-slate-400 text-sm">Epoch: {stats.trainingEpoch} / 50</div>
                 </div>
                 <div className="text-right">
                   <div className="text-3xl font-bold text-emerald-400">{stats.accuracy.toFixed(1)}%</div>
                   <div className="text-xs text-slate-500">验证集精度</div>
                 </div>
               </div>
               
               <div className="flex-1 min-h-0 bg-grid-900/50 rounded-lg p-2 border border-grid-700">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lossHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="epoch" stroke="#64748b" />
                      <YAxis stroke="#64748b" domain={[0, 1]} />
                      <Tooltip contentStyle={{backgroundColor: '#0f172a', borderColor: '#334155'}} />
                      <Line type="monotone" dataKey="loss" stroke="#fbbf24" strokeWidth={3} dot={false} animationDuration={0} />
                    </LineChart>
                  </ResponsiveContainer>
               </div>
            </div>
          )}

          {step === 'COMPLETE' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 text-emerald-400 animate-bounce">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">模型升级完毕</h2>
              <p className="text-slate-400 max-w-md mb-8">
                已根据您的单日实测数据，完成了对50年历史工况的物理映射，并成功微调了预测模型。大理电网专属精度提升至 99.1%。
              </p>
              <button 
                onClick={onComplete}
                className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-lg shadow-emerald-900/50 transition-all"
              >
                应用新模型并预测
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
