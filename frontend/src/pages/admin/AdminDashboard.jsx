import React, { useState, useEffect } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { adminService } from '../../services/admin';
import { Users, Megaphone, ShieldAlert, Activity, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAnalyticsOverview();
      setStats(response.data);
    } catch (err) {
      setError('Connection failure. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  const dashboardItems = [
    { label: 'Total Users', value: stats?.total_users || 0, icon: Users, color: '#6366f1', trend: '+12%' },
    { label: 'Announcements', value: stats?.active_announcements || 0, icon: Megaphone, color: '#10b981', trend: 'Stable' },
    { label: 'Security Events', value: stats?.security_events || 0, icon: ShieldAlert, color: '#f43f5e', trend: '-5%' },
    { label: 'System Uptime', value: '99.9%', icon: Activity, color: '#f59e0b', trend: 'Optimal' },
  ];

  return (
    <MainLayout>
      <div className="p-8 space-y-10 animate-fade-in max-w-7xl mx-auto">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Admin Dashboard</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">Global administration of platform parameters and security.</p>
          </div>
          <button 
            onClick={loadStats}
            className="p-3 bg-[#0f172a]/50 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-all backdrop-blur-md"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-500 font-bold text-[10px] uppercase tracking-widest">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardItems.map((item, i) => (
            <div key={i} className="pro-card p-8 flex flex-col justify-between group">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center group-hover:border-indigo-500/30 transition-all">
                  <item.icon className="w-6 h-6" style={{ color: item.color }} />
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
                  {item.trend.includes('+') ? <ArrowUpRight className="w-3 h-3 text-emerald-500" /> : <ArrowDownRight className="w-3 h-3 text-red-500" />}
                  {item.trend}
                </div>
              </div>
              <div className="mt-8">
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[3px] mb-1">{item.label}</p>
                <p className="text-4xl font-bold text-white tracking-tighter">{loading ? '...' : item.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 pro-card p-10 flex flex-col h-[400px]">
            <h3 className="text-sm font-bold text-white mb-8 flex items-center gap-4 uppercase tracking-[2px]">
              <Activity className="w-4 h-4 text-indigo-500" /> Revenue Analysis
            </h3>
            <div className="flex-1 flex items-center justify-center border border-dashed border-white/5 rounded-3xl bg-white/[0.01]">
              <p className="text-slate-600 text-[10px] font-bold uppercase tracking-[4px]">Initializing Data Matrix...</p>
            </div>
          </div>

          <div className="pro-card p-10 flex flex-col justify-between h-[400px] border-indigo-500/10 bg-indigo-500/[0.02]">
            <div>
              <h3 className="text-lg font-bold text-white mb-3 tracking-tight">System Status</h3>
              <p className="text-slate-500 text-sm font-medium leading-relaxed italic">
                All services are operational. Database latency is currently at 12ms.
              </p>
            </div>
            
            <div className="space-y-4">
               {[1,2,3].map(i => (
                 <div key={i} className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 rounded-full animate-pulse" style={{ width: `${60 + i*10}%` }}></div>
                 </div>
               ))}
            </div>

            <button className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold uppercase tracking-[2px] text-[10px] shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all">
              Run Diagnostics
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};