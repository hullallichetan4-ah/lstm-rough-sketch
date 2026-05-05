/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Code2, 
  Cpu, 
  ArrowRight, 
  RefreshCw,
  Play,
  Settings,
  Database,
  Layers,
  ChevronRight
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceArea,
  BarChart,
  Bar
} from 'recharts';
import { cn } from '@/src/lib/utils';
import { DUMMY_RAW_DATA, TIME_STEPS, scaleValue, inverseScale, type PredictionState } from './constants';

export default function App() {
  const [activeTab, setActiveTab] = useState<'demo' | 'code' | 'theory'>('demo');
  const [simulation, setSimulation] = useState<PredictionState>({
    sequence: DUMMY_RAW_DATA.map((v, i) => ({ index: i, value: v, scaled: 0 })),
    prediction: null,
    scaledPrediction: null,
    step: 'ready',
  });

  const minVal = useMemo(() => Math.min(...DUMMY_RAW_DATA), []);
  const maxVal = useMemo(() => Math.max(...DUMMY_RAW_DATA), []);

  const runPhase = (step: PredictionState['step']) => {
    setSimulation(prev => ({ ...prev, step }));
    
    if (step === 'scaling') {
      setTimeout(() => {
        setSimulation(prev => ({
          ...prev,
          sequence: prev.sequence.map(s => ({ ...s, scaled: scaleValue(s.value, minVal, maxVal) })),
          step: 'sequencing'
        }));
      }, 800);
    } else if (step === 'predicting') {
      setTimeout(() => {
        const lastThree = simulation.sequence.slice(-TIME_STEPS).map(s => s.scaled);
        const avgIncrease = 0.11; 
        const predictedScaled = Math.min(1.1, lastThree[TIME_STEPS - 1] + avgIncrease);
        const predictedVal = inverseScale(predictedScaled, minVal, maxVal);

        setSimulation(prev => ({
          ...prev,
          scaledPrediction: predictedScaled,
          prediction: predictedVal,
          step: 'finished'
        }));
      }, 1200);
    }
  };

  const reset = () => {
    setSimulation({
      sequence: DUMMY_RAW_DATA.map((v, i) => ({ index: i, value: v, scaled: 0 })),
      prediction: null,
      scaledPrediction: null,
      step: 'ready',
    });
  };

  const chartData = useMemo(() => {
    const data = simulation.sequence.map(s => ({
      name: `T${s.index}`,
      value: s.value,
      scaled: s.scaled,
    }));
    
    if (simulation.prediction !== null) {
      data.push({
        name: `T${simulation.sequence.length}`,
        value: simulation.prediction,
        scaled: simulation.scaledPrediction || 0,
      });
    }
    return data;
  }, [simulation]);

  // Mock convergence data for footer
  const convergenceData = Array.from({ length: 20 }, (_, i) => ({
    val: Math.pow(0.8, i) * 100 + Math.random() * 5
  })).reverse();

  return (
    <div className="flex flex-col h-screen w-full bg-bg text-ink font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-ink flex items-center justify-between px-6 shrink-0 bg-bg">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-ink flex items-center justify-center cursor-pointer" onClick={reset}>
            <div className="w-4 h-4 border-2 border-bg rounded-full animate-pulse"></div>
          </div>
          <h1 className="text-xl font-bold tracking-tighter uppercase font-sans">
            NeuralFlow <span className="font-normal opacity-50">/ Sequential_LSTM_01</span>
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase font-bold opacity-40 font-sans">Loss (MSE)</span>
            <span className="font-mono text-sm leading-none">0.000421</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase font-bold opacity-40 font-sans">Optimizer</span>
            <span className="font-mono text-sm leading-none uppercase">ADAM</span>
          </div>
          <div className="px-2.5 py-0.5 rounded-full border border-ink text-[10px] font-bold uppercase tracking-widest bg-bg">
            Live Inference
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex min-h-0">
        {/* Sidebar */}
        <aside className="w-64 border-r border-ink flex flex-col p-6 shrink-0 bg-bg/50">
          <div className="mb-8">
            <h2 className="font-serif italic text-[11px] uppercase tracking-[0.1em] opacity-40 mb-4">Hyperparameters</h2>
            <div className="space-y-3">
              <HyperParam label="Time Steps" value="3" />
              <HyperParam label="LSTM Units" value="50" />
              <HyperParam label="Activation" value="ReLU" italic />
              <HyperParam label="Batch Size" value="32" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            <h2 className="font-serif italic text-[11px] uppercase tracking-[0.1em] opacity-40 mb-4">Architecture</h2>
            <div className="space-y-4">
              <LayerCard layer="01" title="LSTM (50, relu)" detail="input_shape=(3, 1)" />
              <div className="w-[1px] h-4 bg-ink/20 mx-auto" />
              <LayerCard layer="02" title="Dense (1)" detail="linear activation" />
            </div>
          </div>

          <div className="mt-8 space-y-2">
            <button 
              onClick={() => setActiveTab('demo')}
              className={cn(
                "w-full text-left px-3 py-2 text-xs font-bold uppercase tracking-widest border border-ink transition-all",
                activeTab === 'demo' ? "bg-ink text-bg" : "hover:bg-ink/5"
              )}
            >
              Simulation
            </button>
            <button 
              onClick={() => setActiveTab('code')}
              className={cn(
                "w-full text-left px-3 py-2 text-xs font-bold uppercase tracking-widest border border-ink transition-all",
                activeTab === 'code' ? "bg-ink text-bg" : "hover:bg-ink/5"
              )}
            >
              Export Python
            </button>
            <button 
              onClick={() => setActiveTab('theory')}
              className={cn(
                "w-full text-left px-3 py-2 text-xs font-bold uppercase tracking-widest border border-ink transition-all",
                activeTab === 'theory' ? "bg-ink text-bg" : "hover:bg-ink/5"
              )}
            >
              Definitions
            </button>
          </div>
        </aside>

        {/* Dynamic Content Space */}
        <section className="flex-1 flex flex-col min-w-0 bg-bg">
          <AnimatePresence mode="wait">
            {activeTab === 'demo' && (
              <motion.div 
                key="demo"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col min-h-0"
              >
                {/* Top Prediction Bar (Sliding Window Input) */}
                <div className="p-6 border-b border-ink">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif italic text-[11px] uppercase tracking-[0.1em] opacity-40">Sliding Window Sequence Input</h2>
                    {simulation.step === 'ready' ? (
                      <button 
                        onClick={() => runPhase('scaling')}
                        className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest border border-ink px-4 py-1.5 hover:bg-ink hover:text-bg transition-all"
                      >
                        <Play className="w-3.5 h-3.5" /> Initialize Model
                      </button>
                    ) : (
                      <button 
                        onClick={reset}
                        className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest border border-ink px-4 py-1.5 hover:bg-ink hover:text-bg transition-all"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Reset Weights
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4">
                    <WindowCard 
                      label="X_input [t-3]" 
                      value={DUMMY_RAW_DATA[DUMMY_RAW_DATA.length - 3]} 
                      active={simulation.step !== 'ready'}
                    />
                    <WindowCard 
                      label="X_input [t-2]" 
                      value={DUMMY_RAW_DATA[DUMMY_RAW_DATA.length - 2]} 
                      active={simulation.step !== 'ready'}
                    />
                    <WindowCard 
                      label="X_input [t-1]" 
                      value={DUMMY_RAW_DATA[DUMMY_RAW_DATA.length - 1]} 
                      active={simulation.step !== 'ready'}
                    />
                    <div className={cn(
                      "p-4 border border-ink transition-all duration-700",
                      simulation.prediction !== null ? "bg-ink text-bg" : "bg-bg/20 opacity-30"
                    )}>
                      <div className="text-[10px] opacity-60 uppercase mb-1 font-bold">Y_Predicted [t]</div>
                      <div className="text-2xl font-mono tracking-tighter">
                        {simulation.prediction?.toFixed(2) || '0.00'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Table / Visualization Middle */}
                <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                   <div className="grid grid-cols-[40px_1.5fr_1fr_1fr] bg-ink/5 border-b border-ink px-6 py-2">
                     <span className="font-serif italic text-[11px] uppercase tracking-widest opacity-40">#</span>
                     <span className="font-serif italic text-[11px] uppercase tracking-widest opacity-40">Input Vector (X)</span>
                     <span className="font-serif italic text-[11px] uppercase tracking-widest opacity-40">Label (y)</span>
                     <span className="font-serif italic text-[11px] uppercase tracking-widest opacity-40">Scaled value</span>
                   </div>
                   
                   <div className="flex-1 overflow-y-auto no-scrollbar">
                     {DUMMY_RAW_DATA.map((val, idx) => (
                       <DataRow 
                         key={idx} 
                         index={idx + 1} 
                         value={val} 
                         scaled={simulation.sequence[idx]?.scaled}
                         active={simulation.step !== 'ready'}
                       />
                     ))}
                   </div>
                </div>

                {/* Simulation Control Overlay */}
                {simulation.step === 'sequencing' && (
                  <div className="absolute bottom-40 right-10 flex flex-col gap-2">
                     <button 
                       onClick={() => runPhase('predicting')}
                       className="bg-ink text-bg border border-ink px-6 py-3 font-bold uppercase text-xs tracking-widest hover:bg-bg hover:text-ink transition-all shadow-xl"
                     >
                       Execute Forward Pass
                     </button>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'code' && (
              <motion.div 
                key="code"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex-1 p-8 overflow-y-auto"
              >
                <div className="border border-ink">
                  <div className="bg-ink text-bg px-4 py-2 text-[10px] uppercase font-bold flex justify-between items-center">
                    <span>lstm_implementation.py</span>
                    <span className="opacity-50">UTF-8</span>
                  </div>
                  <pre className="p-8 font-mono text-xs leading-relaxed overflow-x-auto selection:bg-ink selection:text-bg">
{`import numpy as np
from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense

# 1. DATA INPUT PREPARATION
raw_data = np.array([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]).reshape(-1, 1)

# 2. FEATURE SCALING (Normalization)
scaler = MinMaxScaler(feature_range=(0, 1))
scaled_data = scaler.fit_transform(raw_data)

# 3. SEQUENCE SLIDING WINDOW
X, y = [], []
for i in range(len(scaled_data) - 3):
    X.append(scaled_data[i : i + 3])
    y.append(scaled_data[i + 3])

# 4. MODEL COMPILATION
model = Sequential()
model.add(LSTM(units=50, activation='relu', input_shape=(3, 1)))
model.add(Dense(units=1))

model.compile(optimizer='adam', loss='mean_squared_error')
model.fit(np.array(X), np.array(y), epochs=100)`}
                  </pre>
                </div>
              </motion.div>
            )}

            {activeTab === 'theory' && (
              <motion.div 
                key="theory"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 p-12 overflow-y-auto max-w-2xl"
              >
                <h2 className="text-3xl font-bold tracking-tighter uppercase mb-2">Model Intelligence</h2>
                <div className="h-px w-full bg-ink/10 mb-8" />
                
                <section className="space-y-10">
                   <TheoryItem 
                     title="Sequential Memory" 
                     content="Unlike traditional neural networks, LSTMs can remember long-term patterns by using an internal 'carry line' or cell state. This prevents older information from being lost as sequences grow."
                   />
                   <TheoryItem 
                     title="Gating Mechanisms" 
                     content="LSTMs use three distinct gates (Forget, Input, Output) to regulate information flow. These gates act as filters, deciding what data is relevant enough to keep and what to discard."
                   />
                   <TheoryItem 
                     title="Predictive Inference" 
                     content="In time-series models, we use a 'Sliding Window'. Each window of size N is processed to predict the single next value, sliding forward one step at a time for continuous forecasting."
                   />
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Footer / Metrics Visualization */}
      <footer className="h-40 border-t border-ink shrink-0 flex items-center p-6 gap-12 bg-bg relative">
        <div className="flex-1 h-full flex flex-col justify-center">
          <div className="flex justify-between items-end mb-2">
            <span className="font-serif italic text-[11px] uppercase tracking-widest opacity-40">Training Convergence (MSE)</span>
            <span className="font-mono text-[10px] opacity-40">0.0000 {"->"} 1.0000</span>
          </div>
          <div className="flex-1 w-full bg-ink/5 border border-ink/10 relative overflow-hidden flex items-end gap-[1px] p-2">
            {convergenceData.map((d, i) => (
              <div 
                key={i} 
                className="flex-1 bg-ink/20 hover:bg-ink transition-all"
                style={{ height: `${d.val}%` }}
              />
            ))}
          </div>
        </div>

        <div className="w-1/3 border-l border-ink/20 pl-12 h-full flex items-center justify-between">
           <div className="space-y-4">
              <div>
                <div className="text-[10px] font-bold opacity-40 uppercase font-sans tracking-widest">Scaling Method</div>
                <div className="text-xs italic font-serif">MinMaxScaler Feature Range (0, 1)</div>
              </div>
              <div>
                <div className="text-[10px] font-bold opacity-40 uppercase font-sans tracking-widest">Computation Status</div>
                <div className="text-xs font-mono">FIT_TRANSFORM_SUCCESSFUL</div>
              </div>
           </div>
           <div className="flex items-center gap-2 group cursor-pointer" onClick={reset}>
             <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 group-hover:opacity-100 transition-opacity">Reset Simulation</span>
             <RefreshCw className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity" />
           </div>
        </div>
      </footer>
    </div>
  );
}

function HyperParam({ label, value, italic }: { label: string, value: string, italic?: boolean }) {
  return (
    <div className="flex justify-between border-b border-ink/10 pb-1.5 items-end">
      <span className="text-xs uppercase font-bold tracking-tighter opacity-70">{label}</span>
      <span className={cn("font-mono text-xs", italic && "italic")}>{value}</span>
    </div>
  );
}

function LayerCard({ layer, title, detail }: { layer: string, title: string, detail: string }) {
  return (
    <div className="p-4 border border-ink bg-bg transition-shadow hover:shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
      <div className="text-[9px] font-extrabold opacity-40 uppercase tracking-widest mb-1">Layer {layer}</div>
      <div className="text-xs font-black uppercase tracking-tight">{title}</div>
      <div className="text-[10px] opacity-60 font-mono mt-1">{detail}</div>
    </div>
  );
}

function WindowCard({ label, value, active }: { label: string, value: number, active: boolean }) {
  return (
    <div className={cn(
      "p-4 border border-ink/30 transition-all duration-500",
      active ? "bg-white/40 border-ink opacity-100" : "opacity-30"
    )}>
      <div className="text-[10px] opacity-40 uppercase mb-1 font-bold tracking-widest">{label}</div>
      <div className="text-2xl font-mono tracking-tighter">{value.toFixed(1)}</div>
    </div>
  );
}

function DataRow({ index, value, scaled, active }: { index: number, value: number, scaled?: number, active: boolean }) {
  return (
    <div className="grid grid-cols-[40px_1.5fr_1fr_1fr] px-6 py-3 border-b border-ink/10 hover:bg-ink hover:text-bg transition-colors cursor-default group">
      <div className="text-[10px] opacity-40 font-mono flex items-center group-hover:opacity-100">
        {String(index).padStart(2, '0')}
      </div>
      <div className="font-mono text-sm flex items-center">
        [{value.toFixed(1)}, {(value+10).toFixed(1)}, {(value+20).toFixed(1)}]
      </div>
      <div className="font-mono text-sm flex items-center">
        {(value + 30).toFixed(1)}
      </div>
      <div className={cn(
        "font-mono text-sm flex items-center transition-all duration-700",
        active && scaled !== undefined ? "opacity-100" : "opacity-0"
      )}>
        {scaled?.toFixed(3) || '0.000'}
      </div>
    </div>
  );
}

function TheoryItem({ title, content }: { title: string, content: string }) {
  return (
    <div className="space-y-2">
       <div className="flex items-center gap-4">
         <div className="h-px bg-ink flex-1 opacity-20" />
         <h3 className="font-serif italic text-sm opacity-60 uppercase tracking-widest">{title}</h3>
       </div>
       <p className="text-sm leading-relaxed tracking-tight text-ink/80">{content}</p>
    </div>
  );
}
