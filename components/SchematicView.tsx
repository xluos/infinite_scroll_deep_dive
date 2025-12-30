
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollMetrics, AppState, Item, VirtualRange } from '../types';
import { ITEM_HEIGHT } from '../constants';
import { RefreshCcw, Box, ArrowRightLeft } from 'lucide-react';

interface SchematicViewProps {
  metrics: ScrollMetrics;
  items: Item[];
  virtualRange: VirtualRange;
  appState: AppState;
}

interface FlyingNode {
  id: string;
  direction: 'down' | 'up';
  startY: number;
  endY: number;
  dataId: number;
}

export const SchematicView: React.FC<SchematicViewProps> = ({
  metrics,
  items,
  virtualRange,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevRangeStart = useRef(virtualRange.start);
  const [flyingNodes, setFlyingNodes] = useState<FlyingNode[]>([]);
  const [scrollDir, setScrollDir] = useState<'up' | 'down' | 'idle'>('idle');
  const lastScrollTop = useRef(metrics.scrollTop);

  const SCALE = 0.12; 
  const totalHeight = items.length * ITEM_HEIGHT;
  
  const scaledTotalHeight = totalHeight * SCALE;
  const scaledViewportHeight = (metrics.clientHeight || 500) * SCALE;
  const scaledScrollTop = metrics.scrollTop * SCALE;
  const scaledWindowTop = virtualRange.offsetY * SCALE;
  const scaledWindowHeight = (virtualRange.end - virtualRange.start) * ITEM_HEIGHT * SCALE;

  useEffect(() => {
    if (metrics.scrollTop > lastScrollTop.current) setScrollDir('down');
    else if (metrics.scrollTop < lastScrollTop.current) setScrollDir('up');
    lastScrollTop.current = metrics.scrollTop;

    const idleTimer = setTimeout(() => setScrollDir('idle'), 200);

    // 当虚拟列表范围发生变化
    if (virtualRange.start !== prevRangeStart.current) {
      const isDown = virtualRange.start > prevRangeStart.current;
      
      // 计算被复用的数据 ID
      const dataId = isDown ? virtualRange.end - 1 : virtualRange.start;

      const newNode: FlyingNode = {
        id: Math.random().toString(),
        direction: isDown ? 'down' : 'up',
        // 起点：离开的那一端； 终点：进入的那一端
        startY: isDown ? scaledWindowTop : (scaledWindowTop + scaledWindowHeight),
        endY: isDown ? (scaledWindowTop + scaledWindowHeight) : scaledWindowTop,
        dataId
      };

      setFlyingNodes(prev => [...prev.slice(-10), newNode]); 
      prevRangeStart.current = virtualRange.start;

      setTimeout(() => {
        setFlyingNodes(prev => prev.filter(n => n.id !== newNode.id));
      }, 1500); 
    }

    return () => clearTimeout(idleTimer);
  }, [virtualRange.start, metrics.scrollTop, scaledWindowTop, scaledWindowHeight, virtualRange.end]);

  useEffect(() => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const targetScrollTop = scaledScrollTop - (container.clientHeight / 2) + (scaledViewportHeight / 2);
      container.scrollTop = targetScrollTop;
    }
  }, [scaledScrollTop, scaledViewportHeight]);

  return (
    <div className="h-full w-full flex flex-col bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-inner">
      <div className="p-3 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between z-10">
         <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full shadow-lg ${scrollDir !== 'idle' ? 'bg-blue-400 animate-pulse' : 'bg-emerald-500'}`}></div>
            <h2 className="text-slate-300 font-mono text-[10px] uppercase tracking-widest font-bold">
              Memory Engine: Direct Node Recycler
            </h2>
         </div>
         <div className="flex items-center gap-2 font-mono text-[9px]">
            <span className="text-slate-500 uppercase">Status:</span>
            <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 tracking-tighter">NODE_MIGRATION_ACTIVE</span>
         </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 relative overflow-y-auto custom-scrollbar bg-[radial-gradient(circle_at_top,_#1e293b_0%,_#0f172a_100%)] scroll-smooth"
      >
        <div className="relative flex items-start justify-center pt-8 pb-48 min-h-full">
            
            {/* The Central Data Container */}
            <div 
              className="relative w-32 bg-slate-900/40 border border-slate-800 transition-all duration-500 shadow-2xl"
              style={{ height: `${Math.max(scaledTotalHeight, 400)}px` }}
            >
              {/* ACTIVE_POOL: Green Box */}
              <motion.div 
                className="absolute left-[-2px] right-[-2px] bg-emerald-500/10 border-x-2 border-emerald-500/40 z-10 overflow-hidden"
                animate={{ top: scaledWindowTop, height: scaledWindowHeight }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              >
                 <div className="w-full h-full flex flex-col px-1.5 py-1 gap-1 opacity-20">
                    {Array.from({ length: 15 }).map((_, i) => (
                      <div key={i} className="h-1.5 w-full bg-emerald-400 rounded-full"></div>
                    ))}
                 </div>
              </motion.div>

              {/* Viewport Box */}
              <motion.div 
                className="absolute left-[-8px] right-[-8px] border-2 border-blue-500/80 rounded shadow-[0_0_30px_rgba(59,130,246,0.2)] z-20 pointer-events-none"
                animate={{ top: scaledScrollTop, height: scaledViewportHeight }}
                transition={{ type: 'tween', ease: 'linear', duration: 0.1 }}
              >
                 <div className="absolute -right-20 top-0 bg-blue-500 text-white text-[7px] px-1.5 py-0.5 font-bold rounded-sm uppercase tracking-tighter">Viewport</div>
              </motion.div>

              {/* RECYCLING ANIMATIONS - Simplified Direct Path */}
              <div className="absolute left-full ml-2 top-0 bottom-0 w-24 pointer-events-none">
                <AnimatePresence>
                    {flyingNodes.map(node => (
                      <motion.div
                        key={node.id}
                        initial={{ opacity: 0, x: 0, y: node.startY }}
                        animate={{ 
                          opacity: [0, 1, 1, 0],
                          y: [node.startY, node.endY],
                          x: [0, 8, 8, 0] // 稍微向外倾斜一点以避开边界，但不分段停顿
                        }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.2, ease: "easeInOut" }}
                        className="absolute z-50 flex items-center gap-1.5"
                      >
                          <div className="bg-slate-900 border border-emerald-500 p-1 rounded shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-1.5 min-w-[60px]">
                              <Box size={10} className="text-emerald-400 shrink-0" />
                              <div className="flex flex-col">
                                 <span className="text-[6px] text-emerald-500 font-bold leading-none uppercase">Moving</span>
                                 <span className="text-[7px] text-white font-mono font-bold">#{node.dataId}</span>
                              </div>
                          </div>
                          
                          {/* Visual hint line back to pool */}
                          <div className="w-4 h-px bg-gradient-to-r from-emerald-500/50 to-transparent"></div>
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>

              {/* Background Data Matrix */}
              <div className="absolute inset-0 flex flex-col pointer-events-none opacity-[0.03] overflow-hidden">
                {Array.from({ length: Math.min(items.length, 500) }).map((_, i) => (
                   <div key={i} className="w-full border-b border-slate-100" style={{ height: `${ITEM_HEIGHT * SCALE}px`, flexShrink: 0 }}></div>
                ))}
              </div>
            </div>
        </div>

        {/* Legend */}
        <div className="sticky bottom-4 mx-4 bg-slate-900/90 backdrop-blur-xl p-4 rounded-xl border border-slate-700/50 shadow-2xl z-50">
            <div className="flex flex-col gap-3">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-[9px] uppercase font-bold tracking-widest text-slate-400">
                     <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span>Viewport</span>
                     </div>
                     <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 bg-emerald-500/20 border border-emerald-500/60 rounded"></div>
                        <span>Memory Pool</span>
                     </div>
                  </div>
                  <div className="text-[9px] font-mono text-emerald-400 flex items-center gap-1.5">
                     <RefreshCcw size={10} className="animate-spin" />
                     REUSE_ENGINE_STABLE
                  </div>
               </div>
               
               <div className="p-2.5 bg-black/40 rounded border border-slate-800 text-[10px] text-slate-400 leading-relaxed">
                  <span className="text-emerald-400 font-bold mr-1">循环原理：</span>
                  节点在首尾之间<span className="text-white italic">直接迁移</span>。向上滚动时，底部的节点被移动到顶部；向下滚动时，顶部的节点移动到底部。这种“节点搬运”让内存占用始终保持恒定。
               </div>
            </div>
        </div>
      </div>
    </div>
  );
};
