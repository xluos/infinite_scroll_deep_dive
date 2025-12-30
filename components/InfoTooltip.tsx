import React from 'react';

interface InfoTooltipProps {
  text: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ text }) => {
  return (
    <div className="group relative flex items-center justify-center ml-2 cursor-help">
      <div className="w-4 h-4 rounded-full bg-slate-600 text-xs flex items-center justify-center text-slate-200 font-bold">?</div>
      <div className="absolute bottom-full mb-2 hidden w-48 p-2 text-xs bg-black text-white rounded opacity-0 group-hover:block group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
        {text}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black"></div>
      </div>
    </div>
  );
};