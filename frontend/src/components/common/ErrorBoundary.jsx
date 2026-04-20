import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught runtime error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center p-8 selection:bg-rose-500/20">
          <div className="glass-card max-w-md w-full p-12 text-center border-rose-500/20 shadow-2xl shadow-rose-900/10">
            <div className="w-24 h-24 bg-rose-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-rose-500/20 glow-effect">
              <ShieldAlert className="w-12 h-12 text-rose-500" />
            </div>
            <h2 className="text-3xl font-black text-white mb-4 uppercase tracking-tighter">System Malfunction</h2>
            <p className="text-slate-400 mb-10 leading-relaxed font-medium opacity-80 italic">
              A critical runtime divergence has occurred. Our diagnostic systems have recorded this event.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-5 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl font-black uppercase tracking-[4px] text-[10px] shadow-2xl shadow-rose-600/30 transition-all flex items-center justify-center gap-3 active:scale-95"
            >
              <RotateCcw className="w-5 h-5" /> REINITIALIZE CORE
            </button>
            <div className="mt-8 pt-8 border-t border-white/5">
              <p className="text-[9px] text-slate-600 font-black uppercase tracking-[2px] break-all leading-tight">
                Trace: {this.state.error?.message || "Unknown Exception"}
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
