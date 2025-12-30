
import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Item, AppState, VirtualRange } from '../types';
import { ITEM_HEIGHT, SENTINEL_HEIGHT, BUFFER_COUNT } from '../constants';
import { Loader2, ArrowDown, RefreshCw } from 'lucide-react';

interface PhoneSimulatorProps {
  items: Item[];
  visibleItems: Item[];
  virtualRange: VirtualRange;
  appState: AppState;
  onScroll: (metrics: { scrollTop: number; scrollHeight: number; clientHeight: number }) => void;
  setSentinelRef: (node: HTMLDivElement | null) => void;
}

export const PhoneSimulator: React.FC<PhoneSimulatorProps> = ({
  items,
  visibleItems,
  virtualRange,
  appState,
  onScroll,
  setSentinelRef,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      onScroll({ scrollTop, scrollHeight, clientHeight });
    }
  };

  const totalHeight = items.length * ITEM_HEIGHT;

  // 计算当前的渲染池大小（视口能容纳的节点 + 缓冲区）
  const poolSize = visibleItems.length;

  return (
    <div className="relative mx-auto border-[10px] border-slate-800 rounded-[2.5rem] h-full max-h-[600px] w-full max-w-[300px] bg-white shadow-2xl flex flex-col overflow-hidden ring-1 ring-slate-700/50">
      {/* Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-5 w-24 bg-slate-800 rounded-b-xl z-30"></div>

      {/* App Header */}
      <div className="h-14 bg-white/95 backdrop-blur border-b border-slate-100 flex items-center px-4 shadow-sm z-20 shrink-0 mt-4">
        <div>
          <h1 className="font-bold text-slate-800 text-sm tracking-tight">Active Node Pool</h1>
          <p className="text-[8px] text-emerald-500 font-mono font-bold uppercase">Dynamic Recycling Active</p>
        </div>
      </div>

      {/* Scrollable Container */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto phone-scroll relative bg-slate-50"
      >
        <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
          
          <div 
            style={{ 
              transform: `translateY(${virtualRange.offsetY}px)`,
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0
            }}
            className="px-3 pt-3"
          >
            <div className="flex flex-col gap-2.5">
              {visibleItems.map((item, index) => {
                // 计算该数据当前占用的“Slot ID”
                // 在虚拟滚动的本质中，这些 DOM 节点是根据索引动态生成的
                // 视觉上我们给它一个 Slot 编号 (0 to Buffer+Visible)
                const slotId = (virtualRange.start + index) % (poolSize || 1);

                return (
                  <motion.div
                    key={item.id} // 保持 item.id 作为 key 是 React 的要求，但我们通过动画强调“切换”
                    initial={{ opacity: 0.5, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`${item.color} rounded-xl shadow-sm p-4 flex items-center justify-between text-white relative h-[88px] overflow-hidden group`}
                  >
                    {/* Background Slot Watermark */}
                    <div className="absolute -right-2 -bottom-4 text-white/10 font-black text-6xl pointer-events-none group-hover:text-white/20 transition-colors">
                      {slotId}
                    </div>

                    <div className="flex flex-col relative z-10">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="bg-white/20 px-1.5 py-0.5 rounded text-[8px] font-mono border border-white/10 uppercase tracking-tighter">
                          Data #{item.id-1}
                        </span>
                        <span className="bg-black/20 px-1.5 py-0.5 rounded text-[8px] font-mono border border-black/10 uppercase tracking-tighter flex items-center gap-1">
                          <RefreshCw size={8} className="animate-spin-slow" />
                          Slot {slotId}
                        </span>
                      </div>
                      <span className="font-bold text-lg leading-tight">Virtual Block</span>
                    </div>

                    <div className="flex flex-col items-end relative z-10">
                       <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center mb-1">
                          <Box01Icon />
                       </div>
                       <span className="text-[7px] opacity-60 font-mono">REUSED NODE</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div
            ref={setSentinelRef}
            className="absolute left-0 right-0 bottom-0 flex items-center justify-center"
            style={{ height: `${SENTINEL_HEIGHT}px` }}
          >
            {appState === AppState.FETCHING ? (
              <div className="flex items-center gap-2 text-blue-500 font-medium text-xs">
                <Loader2 className="animate-spin" size={14} />
                <span>Fetching Data...</span>
              </div>
            ) : (
              <div className="text-slate-300 flex flex-col items-center gap-1 opacity-20">
                <ArrowDown size={12} className="animate-bounce" />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-20 h-1 bg-slate-200 rounded-full z-20"></div>
    </div>
  );
};

// Simple Icon Component
const Box01Icon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white">
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
    <path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>
  </svg>
);
