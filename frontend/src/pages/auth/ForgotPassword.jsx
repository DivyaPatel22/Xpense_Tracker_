import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';

export const ForgotPassword = () => (
  <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center p-6 selection:bg-indigo-500/30">
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
       <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/5 rounded-full blur-[120px]"></div>
       <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-emerald-600/5 rounded-full blur-[100px]"></div>
    </div>

    <div className="glass-card w-full max-w-md p-12 text-center relative z-10 border-white/5">
      <div className="w-20 h-20 bg-indigo-600/10 rounded-[2rem] flex items-center justify-center mx-auto mb-10 border border-white/10 shadow-2xl">
        <Mail className="w-10 h-10 text-indigo-500" />
      </div>
      
      <h1 className="text-3xl font-black text-white mb-4 uppercase tracking-tighter">Identity Retrieval</h1>
      <p className="text-slate-500 mb-10 text-sm font-medium italic opacity-70">
        Enter your registered coordinate to receive a secure access restoration protocol.
      </p>
      
      <div className="space-y-6 text-left mb-10">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-[3px] ml-1">Coordinate Email</label>
          <input 
            type="email" 
            placeholder="identity@expenseiq.network"
            className="w-full h-16 bg-white/5 border border-white/10 rounded-2xl px-6 text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.08] transition-all font-bold"
          />
        </div>
      </div>

      <button className="w-full h-16 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-[4px] text-xs shadow-2xl shadow-indigo-600/30 transition-all active:scale-95 mb-8">
        Pulse Reset Signal
      </button>

      <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-[10px] font-black uppercase tracking-[2.5px] group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
        Return to Nexus
      </Link>
    </div>
  </div>
);