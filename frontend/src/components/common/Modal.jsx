import React from 'react';
import { X } from 'lucide-react';

export const Modal = ({ isOpen, title, onClose, children, size = 'md' }) => {
  if (!isOpen) return null;
  
  const sizes = { 
    sm: 'max-w-sm', 
    md: 'max-w-md', 
    lg: 'max-w-lg',
    xl: 'max-w-xl'
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-6 animate-fade-in">
      <div className={`${sizes[size]} w-full bg-[#0f172a] backdrop-blur-2xl border border-white/10 rounded-xl shadow-2xl flex flex-col max-h-[90vh]`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5 flex-shrink-0">
          <h2 className="text-sm font-bold text-white uppercase tracking-[2px]">{title}</h2>
          <button 
            onClick={onClose} 
            className="p-2 text-zinc-500 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        
        {/* Scrollable Content */}
        <div className="p-8 overflow-y-auto no-scrollbar flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};