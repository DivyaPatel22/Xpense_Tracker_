import React from 'react';
import { Ghost, Plus } from 'lucide-react';

export const EmptyState = ({ 
  title = "No data available", 
  description = "Get started by adding your first record to see it here.", 
  icon: Icon = Ghost,
  actionLabel, 
  onAction 
}) => {
  return (
    <div className="glass-card p-16 flex flex-col items-center text-center border-dashed border-2 border-white/5 bg-transparent">
      <div className="p-8 bg-indigo-600/5 rounded-[2.5rem] mb-8 group hover:scale-110 transition-all duration-500 border border-indigo-500/10 shadow-2xl">
        <Icon className="w-16 h-16 text-indigo-500/40 group-hover:text-indigo-400 transition-colors duration-500" />
      </div>
      <h3 className="text-2xl font-black text-white mb-3 tracking-tighter uppercase">{title}</h3>
      <p className="text-slate-500 max-w-sm mx-auto leading-relaxed mb-10 font-medium italic opacity-70">
        {description}
      </p>
      {actionLabel && onAction && (
        <button 
          onClick={onAction}
          className="px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-[3px] shadow-2xl shadow-indigo-600/20 transition-all active:scale-95 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> {actionLabel}
        </button>
      )}
    </div>
  );
};
