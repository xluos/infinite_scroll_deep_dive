
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { PhoneSimulator } from './components/PhoneSimulator';
import { SchematicView } from './components/SchematicView';
import { Logger } from './components/Logger';
import { Item, AppState, ScrollMetrics, VirtualRange } from './types';
import { 
  INITIAL_ITEMS, 
  ITEMS_PER_PAGE, 
  MOCK_DELAY_MS, 
  ITEM_HEIGHT, 
  BUFFER_COUNT,
  getRandomColor 
} from './constants';
import { RotateCcw, Box, Zap } from 'lucide-react';

interface LogEntry {
  id: string;
  time: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'action';
}

function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [metrics, setMetrics] = useState<ScrollMetrics>({ scrollTop: 0, scrollHeight: 0, clientHeight: 0 });
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [sentinelRef, setSentinelRef] = useState<HTMLDivElement | null>(null);
  const [resetKey, setResetKey] = useState(0); // 用于强制重新挂载模拟器

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const time = new Date().toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev.slice(-40), { id: Math.random().toString(36), time, message, type }]);
  }, []);

  const initializeApp = useCallback(() => {
    const initial = Array.from({ length: INITIAL_ITEMS }).map((_, i) => ({
      id: i + 1,
      color: getRandomColor(i),
      height: ITEM_HEIGHT
    }));
    setItems(initial);
    setMetrics({ scrollTop: 0, scrollHeight: 0, clientHeight: 0 });
    setAppState(AppState.IDLE);
    addLog('Virtual Engine Booted. DOM Node Pool initialized.', 'success');
  }, [addLog]);

  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  const virtualRange = useMemo<VirtualRange>(() => {
    const { scrollTop, clientHeight } = metrics;
    if (clientHeight === 0) return { start: 0, end: 12, offsetY: 0 };
    const startIdx = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - BUFFER_COUNT);
    const endIdx = Math.min(items.length, Math.ceil((scrollTop + clientHeight) / ITEM_HEIGHT) + BUFFER_COUNT);
    return { start: startIdx, end: endIdx, offsetY: startIdx * ITEM_HEIGHT };
  }, [metrics.scrollTop, metrics.clientHeight, items.length]);

  const visibleItems = useMemo(() => items.slice(virtualRange.start, virtualRange.end), [items, virtualRange]);

  useEffect(() => {
    if (virtualRange.start > 0) {
        addLog(`Recycling: Shifted window to index ${virtualRange.start}. Repurposing DOM nodes.`, 'action');
    }
  }, [virtualRange.start, addLog]);

  useEffect(() => {
    if (!sentinelRef) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && appState === AppState.IDLE) triggerFetch();
    }, { threshold: 0.1 });
    observer.observe(sentinelRef);
    return () => observer.disconnect();
  }, [sentinelRef, appState, items.length]);

  const triggerFetch = async () => {
    setAppState(AppState.FETCHING);
    addLog('Intersected Sentinel. Fetching raw data chunks...', 'warning');
    setTimeout(() => {
      const newItems = Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => {
        const id = items.length + i + 1;
        return { id, color: getRandomColor(id), height: ITEM_HEIGHT };
      });
      setItems(prev => [...prev, ...newItems]);
      setAppState(AppState.IDLE);
      addLog(`Dataset expanded. DOM nodes remain constant.`, 'success');
    }, MOCK_DELAY_MS);
  };

  const handleScroll = (newMetrics: ScrollMetrics) => {
    setMetrics(newMetrics);
    if (appState === AppState.IDLE) setAppState(AppState.SCROLLING);
    const timeout = setTimeout(() => setAppState(prev => prev === AppState.SCROLLING ? AppState.IDLE : prev), 300);
    return () => clearTimeout(timeout);
  };

  const handleReset = () => {
    setLogs([]);
    setResetKey(prev => prev + 1);
    initializeApp();
    addLog('System Reset initiated. Purging memory and recalibrating offsets.', 'warning');
  };

  return (
    <div className="h-screen w-screen bg-slate-900 text-slate-200 p-4 flex flex-col gap-4 overflow-hidden">
      <header className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20">
            <Zap size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Node Recycler Pro</h1>
            <p className="text-slate-500 text-[10px] font-mono uppercase tracking-widest">Virtualized Rendering Pipeline</p>
          </div>
        </div>
        <button 
          onClick={handleReset} 
          className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 rounded-md transition-all text-xs font-medium border border-slate-700 shadow-lg"
        >
          <RotateCcw size={14} />
          <span>Reset Demo</span>
        </button>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        
        {/* Left: Simulator (Focus on Node Reuse) */}
        <div className="lg:col-span-4 flex flex-col bg-slate-900/40 rounded-2xl border border-slate-800 p-4 relative min-h-0">
            <div className="absolute top-2 left-4 flex items-center gap-1.5 text-slate-600 font-mono text-[9px] uppercase tracking-tighter">
                <Box size={10} />
                Render Pool Simulation
            </div>
            <div className="flex-1 flex items-center justify-center p-2">
              <PhoneSimulator 
                key={resetKey}
                items={items}
                visibleItems={visibleItems}
                virtualRange={virtualRange}
                appState={appState}
                onScroll={handleScroll}
                setSentinelRef={setSentinelRef}
              />
            </div>
        </div>

        {/* Right: Logic Visualizer */}
        <div className="lg:col-span-8 flex flex-col gap-4 min-h-0">
            <div className="flex-1 min-h-0">
                <SchematicView 
                  metrics={metrics}
                  items={items}
                  virtualRange={virtualRange}
                  appState={appState}
                />
            </div>
            <div className="h-44 shrink-0 overflow-hidden">
                <Logger logs={logs} />
            </div>
        </div>
      </main>
    </div>
  );
}

export default App;
