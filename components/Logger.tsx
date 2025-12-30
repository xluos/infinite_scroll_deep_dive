import React, { useEffect, useRef } from 'react';
import { AppState } from '../types';

interface LogEntry {
  id: string;
  time: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'action';
}

interface LoggerProps {
  logs: LogEntry[];
}

export const Logger: React.FC<LoggerProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="h-full bg-slate-950 rounded-xl border border-slate-800 flex flex-col font-mono text-sm overflow-hidden">
      <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider flex justify-between items-center">
        <span>System Activity Log</span>
        <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-1.5 custom-scrollbar">
        {logs.length === 0 && (
            <div className="text-slate-600 italic text-center mt-10">Waiting for interaction...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 animate-fade-in">
            <span className="text-slate-600 shrink-0">[{log.time}]</span>
            <span className={`${
              log.type === 'action' ? 'text-blue-400' :
              log.type === 'success' ? 'text-emerald-400' :
              log.type === 'warning' ? 'text-amber-400' :
              'text-slate-300'
            }`}>
              {log.type === 'action' && '> '}
              {log.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
