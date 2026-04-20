import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Menu } from 'lucide-react';

export const Navbar = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-[#020617]/40 backdrop-blur-xl border-b border-white/5">
    <div className="max-w-7xl mx-auto px-6">
      <div className="flex justify-between items-center h-16">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center transition-all shadow-[0_4px_15px_rgba(99,102,241,0.3)] group-hover:shadow-[0_4px_25px_rgba(99,102,241,0.5)]">
            <TrendingUp className="text-white w-5 h-5" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">Xpense<span className="text-indigo-400"> Tracker</span></span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8">
          {['Home', 'About', 'Features', 'Login'].map((label) => (
            <Link 
              key={label} 
              to={label === 'Home' ? '/' : `/${label.toLowerCase()}`} 
              className="text-[10px] font-bold text-slate-400 hover:text-white uppercase tracking-[2px] transition-colors"
            >
              {label}
            </Link>
          ))}
          <Link to="/signup">
            <button className="bg-indigo-600 text-white px-5 py-2 rounded font-bold text-[10px] uppercase tracking-[2px] hover:bg-indigo-500 transition-all shadow-[0_4px_15px_rgba(99,102,241,0.2)]">
              Get Started
            </button>
          </Link>
        </div>

        <button className="md:hidden p-2 text-slate-400 hover:text-white transition-colors">
          <Menu className="w-5 h-5" />
        </button>
      </div>
    </div>
  </nav>
);