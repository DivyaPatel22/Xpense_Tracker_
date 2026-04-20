import React from 'react';

export const Input = React.forwardRef(({ type = 'text', label, placeholder, error, className = '', ...props }, ref) => (
  <div className="w-full">
    {label && <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 ml-1">{label}</label>}
    <input 
      type={type} 
      placeholder={placeholder} 
      className={`w-full h-10 px-3 bg-[#0a0a0a] border rounded-lg text-white text-sm placeholder:text-zinc-700 focus:outline-none focus:border-white transition-all ${error ? 'border-red-500' : 'border-white/10'} ${className}`} 
      ref={ref} 
      {...props} 
    />
    {error && <span className="text-red-500 font-bold text-[9px] mt-1 ml-1 uppercase tracking-widest">{error}</span>}
  </div>
));