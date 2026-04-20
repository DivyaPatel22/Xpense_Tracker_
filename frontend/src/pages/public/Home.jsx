import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { useAuth } from '../../hooks/useAuth';
import { 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  CheckCircle2,
  TrendingUp,
  Target,
  BarChart3
} from 'lucide-react';

export const Home = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (isAdmin) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const features = [
    {
      icon: Zap,
      title: "Real-time Tracking",
      description: "Monitor your spending as it happens. Instant notifications keep you in control.",
      color: "text-indigo-400"
    },
    {
      icon: Target,
      title: "Smart Budgets",
      description: "Set spending limits and get alerts before you overspend. Simple and effective.",
      color: "text-blue-400"
    },
    {
      icon: BarChart3,
      title: "Visual Reports",
      description: "Clear charts that show you exactly where your money is going every month.",
      color: "text-indigo-400"
    },
    {
      icon: ShieldCheck,
      title: "Secure Data",
      description: "Your financial information is protected with industry-leading security protocols.",
      color: "text-blue-400"
    }
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-indigo-500/30">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-40 overflow-hidden border-b border-white/5">
        {/* Background Image Container */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/hero_bg_abstract.png" 
            alt="Abstract Background" 
            className="w-full h-full object-cover opacity-30 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/50 via-transparent to-[#020617]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-bold uppercase tracking-[2px] text-indigo-400 mb-10 animate-fade-in backdrop-blur-md">
              Xpense Tracker v2.0 Live
            </div>
            <h1 className="text-6xl lg:text-8xl font-bold text-white tracking-tighter mb-8 leading-[0.9]">
              Track Your <br />
              <span className="text-indigo-500 font-medium italic">Wealth.</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg text-slate-400 leading-relaxed mb-12 font-normal">
              The simplest way to manage your personal finances. Clear tracking, 
              smart budgets, and powerful reports designed for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/signup">
                <button className="h-12 px-8 bg-indigo-600 text-white rounded-lg font-bold uppercase tracking-[2px] text-[10px] transition-all hover:bg-indigo-500 flex items-center gap-3 shadow-[0_4px_20px_rgba(99,102,241,0.3)]">
                  Start Now <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link to="/login">
                <button className="h-12 px-8 rounded-lg border border-white/10 text-white font-bold uppercase tracking-[2px] text-[10px] hover:bg-white/5 transition-all backdrop-blur-md">
                  Login to Account
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-[10px] font-bold text-indigo-400 uppercase tracking-[6px] mb-4">Core Features</h2>
            <h3 className="text-4xl font-bold text-white tracking-tight">Simple. Powerful. Minimal.</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <div key={idx} className="pro-card p-10 group transition-all">
                <div className={`w-12 h-12 rounded-lg bg-indigo-500/5 flex items-center justify-center mb-8 border border-indigo-500/10 group-hover:border-indigo-500/30 transition-all`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <h3 className="text-lg font-bold text-white mb-4 tracking-tight">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed font-normal">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Section */}
      <section className="py-32 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <div className="pro-card relative p-0 overflow-hidden border-indigo-500/20 rounded-xl shadow-2xl aspect-video flex flex-col bg-[#0f172a]/50">
                <div className="bg-indigo-500/5 p-4 flex items-center gap-3 border-b border-white/10">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500/20"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500/20"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500/20"></div>
                  </div>
                  <div className="flex-1 bg-white/5 rounded py-1 px-4 text-[8px] text-slate-500 font-bold uppercase tracking-[2px]"> PREVIEW_MODE </div>
                </div>
                <div className="p-8 space-y-6 flex-1">
                   <div className="h-4 w-1/3 bg-indigo-500/10 rounded"></div>
                   <div className="space-y-3">
                     {[1,2,3,4].map(i => <div key={i} className="h-10 bg-indigo-500/[0.03] rounded-lg border border-indigo-500/10"></div>)}
                   </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-4xl font-bold text-white mb-8 leading-[1.1] tracking-tighter uppercase">Clean <br /><span className="text-indigo-500 font-medium italic">Experience.</span></h2>
              <p className="text-slate-400 text-lg mb-10 leading-relaxed font-normal">
                Designed for clarity. No distractions, no ads, just your financial 
                data presented beautifully so you can make better decisions.
              </p>
              <ul className="space-y-4 mb-12">
                {[
                  "Automated transaction listing",
                  "Secure cloud synchronization",
                  "Monthly spending analysis",
                  "Zero advertisement policy"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                    <span className="font-medium text-xs tracking-tight uppercase tracking-widest">{item}</span>
                  </li>
                ))}
              </ul>
              <Link to="/signup">
                <button className="px-8 py-4 border border-indigo-500/20 hover:bg-indigo-500/5 text-indigo-400 rounded-lg font-bold uppercase tracking-[2px] text-[10px] transition-all backdrop-blur-sm">
                  Get Started for Free
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="py-40 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-6">
          <div className="pro-card relative p-16 text-center overflow-hidden bg-indigo-500/5 border-indigo-500/20">
             <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
             <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] -ml-32 -mb-32"></div>
            
            <h2 className="text-4xl font-bold text-white mb-6 tracking-tighter leading-none relative z-10">START YOUR <br />JOURNEY.</h2>
            <p className="text-slate-400 text-lg mb-12 max-w-lg mx-auto font-normal relative z-10">
               Join thousands of users who track their wealth with Xpense Tracker.
            </p>
            <Link to="/signup">
              <button className="h-14 px-12 bg-indigo-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-[3px] hover:bg-indigo-500 transition-all shadow-[0_10px_30px_rgba(99,102,241,0.3)] relative z-10">
                Create Account
              </button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};