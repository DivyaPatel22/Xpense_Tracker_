import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Twitter, Github, Linkedin, Mail } from 'lucide-react';

export const Footer = () => (
  <footer className="bg-black border-t border-white/5 pt-20 pb-10">
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-1 md:col-span-1">
          <Link to="/" className="flex items-center gap-2 mb-6 pointer-events-none">
            <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
              <TrendingUp className="text-black w-4 h-4" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">Xpense Tracker</span>
          </Link>
          <p className="text-zinc-500 text-sm leading-relaxed mb-6">
            Surgical financial management for professionals. 
            Track, verify, and scale your wealth with precision.
          </p>
          <div className="flex gap-4">
            <Twitter className="w-4 h-4 text-zinc-600 hover:text-white cursor-pointer transition-colors" />
            <Github className="w-4 h-4 text-zinc-600 hover:text-white cursor-pointer transition-colors" />
            <Linkedin className="w-4 h-4 text-zinc-600 hover:text-white cursor-pointer transition-colors" />
          </div>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6 text-[10px] uppercase tracking-[2px]">Platform</h4>
          <ul className="space-y-4 text-xs text-zinc-500 font-medium">
            <li><Link to="/features" className="hover:text-white transition-colors">Features</Link></li>
            <li><Link to="/budgets" className="hover:text-white transition-colors">Budgets</Link></li>
            <li><Link to="/reports" className="hover:text-white transition-colors">Analytics</Link></li>
            <li><Link to="/security" className="hover:text-white transition-colors">Security</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6 text-[10px] uppercase tracking-[2px]">Company</h4>
          <ul className="space-y-4 text-xs text-zinc-500 font-medium">
            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/careers" className="hover:text-white transition-colors">Careers</Link></li>
            <li><Link to="/blog" className="hover:text-white transition-colors">Blog</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6 text-[10px] uppercase tracking-[2px]">Systems</h4>
          <p className="text-zinc-500 text-xs mb-4">Subscribe to architectural updates.</p>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Email address" 
              className="w-full bg-[#050505] border border-white/10 rounded px-4 pr-10 py-2 text-xs text-white focus:outline-none focus:border-white transition-colors"
            />
            <button className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors">
              <Mail className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-[1px] text-center md:text-left">
          &copy; {new Date().getFullYear()} Xpense Tracker. All rights reserved. 
        </p>
        <div className="flex gap-8 text-[10px] font-bold uppercase tracking-[1px] text-zinc-600">
          <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
          <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
        </div>
      </div>
    </div>
  </footer>
);