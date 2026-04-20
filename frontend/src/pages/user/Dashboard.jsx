import React, { useState, useEffect } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { dashboardService } from '../../services/dashboard';
import { reportService } from '../../services/report';
import { formatCurrency } from '../../utils/formatting';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import { DollarSign, TrendingUp, TrendingDown, PiggyBank, RefreshCw, Activity, PieChart as PieIcon } from 'lucide-react';

export const Dashboard = () => {
  const [period, setPeriod] = useState('this_month');
  const [metrics, setMetrics] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, [period]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const [metricsRes, categoryRes, trendRes] = await Promise.all([
        dashboardService.getSummary({ period }),
        reportService.getCategoryReport(),
        reportService.getTrend(6)
      ]);
      setMetrics(metricsRes.data || null);
      
      const cats = Array.isArray(categoryRes.data?.items) ? categoryRes.data.items : (Array.isArray(categoryRes.data) ? categoryRes.data : []);
      setCategoryData(cats.map(c => ({
        name: c.category_name || c.name,
        value: Number(c.total_amount || c.amount || 0)
      })));
      
      setTrendData(Array.isArray(trendRes.data) ? trendRes.data : (Array.isArray(trendRes.data?.items) ? trendRes.data.items : []));
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setError('Connection issue. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { icon: DollarSign, label: 'Balance', value: formatCurrency(metrics?.total_balance || 0), color: '#818cf8' },
    { icon: TrendingUp, label: 'Income', value: formatCurrency(metrics?.total_income || 0), color: '#6366f1' },
    { icon: TrendingDown, label: 'Expenses', value: formatCurrency(metrics?.total_expenses || 0), color: '#94a3b8' },
    { icon: PiggyBank, label: 'Savings', value: formatCurrency(metrics?.savings || 0), color: '#c084fc' },
  ];

  const COLORS = ['#6366f1', '#818cf8', '#4f46e5', '#3b82f6', '#60a5fa', '#1e40af'];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0f172a] border border-white/10 p-4 rounded-lg shadow-2xl backdrop-blur-xl">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2 border-b border-white/5 pb-2">{label || 'Details'}</p>
          {payload.map((p, idx) => (
            <div key={idx} className="flex items-center gap-3 mt-1.5">
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color || p.payload.fill }} />
              <p className="text-xs font-medium text-white">{p.name}: <span className="text-white">{formatCurrency(p.value)}</span></p>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <MainLayout>
      <div className="p-8 space-y-8 max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">Real-time financial overview.</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="bg-[#0f172a] border border-white/5 rounded-lg p-1 flex gap-1 backdrop-blur-md">
              {['this_month', 'this_year', 'all_time'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-4 py-1.5 rounded-md text-[10px] font-bold tracking-[1px] transition-all uppercase ${
                    period === p 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                    : 'text-slate-500 hover:text-white'
                  }`}
                >
                  {p.replace('_', ' ')}
                </button>
              ))}
            </div>
            <button 
              onClick={loadDashboard}
              className="p-2 border border-white/5 rounded-lg hover:bg-white/5 transition-all text-slate-500 hover:text-white bg-[#0f172a]/50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-red-500/5 border border-red-500/10 text-red-500 font-bold text-[10px] uppercase tracking-widest">
            <span>{error}</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            [1, 2, 3, 4].map(idx => (
              <div key={idx} className="h-24 bg-white/5 rounded-xl animate-pulse border border-white/5"></div>
            ))
          ) : (
            stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="pro-card p-6 border-white/5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg border border-white/5 flex items-center justify-center bg-white/5 shadow-inner">
                    <Icon className="w-5 h-5" style={{ color: stat.color }} />
                  </div>
                  <div>
                    <p className="text-slate-500 text-[9px] font-bold uppercase tracking-[2px]">{stat.label}</p>
                    <p className="text-2xl font-bold text-white tracking-tighter">{stat.value}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Top Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Trend Chart */}
          <div className="lg:col-span-2 pro-card p-8 flex flex-col h-[450px]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-widest">
                <Activity className="w-4 h-4 text-indigo-500" />
                Income vs Expenses
              </h3>
              <div className="flex items-center gap-4 text-[9px] font-bold uppercase tracking-[1px] text-slate-500">
                <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Income</div>
                <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-slate-600" /> Expenses</div>
              </div>
            </div>
            
            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="period" stroke="#475569" fontSize={9} fontWeight="bold" axisLine={false} tickLine={false} dy={10} />
                  <YAxis stroke="#475569" fontSize={9} fontWeight="bold" axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.05)', strokeWidth: 1 }} />
                  <Area type="monotone" dataKey="income" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                  <Area type="monotone" dataKey="expenses" stroke="#94a3b8" strokeWidth={2} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Summary / Info */}
          <div className="pro-card p-10 flex flex-col justify-center border-indigo-500/10 bg-indigo-500/[0.02]">
            <div className="w-12 h-12 border border-indigo-500/20 rounded-xl flex items-center justify-center mb-8 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.1)] text-indigo-400">
              <PiggyBank className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white tracking-tight mb-3">Total Savings</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              Based on your <span className="text-white font-bold">{period.replace('_', ' ')}</span> data, you've retained <span className="text-indigo-400 font-bold">{formatCurrency(metrics?.savings || 0)}</span>.
            </p>
            <div className="pt-8 border-t border-white/5">
                <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                    <span>Efficiency</span>
                    <span className="text-white">{metrics?.total_income > 0 ? ((metrics.savings / metrics.total_income) * 100).toFixed(1) : 0}%</span>
                </div>
                <div className="w-full bg-white/5 h-1 rounded-full mt-3 overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${metrics?.total_income > 0 ? (metrics.savings / metrics.total_income) * 100 : 0}%` }}></div>
                </div>
            </div>
          </div>
        </div>

        {/* Full Width Category Distribution Pie Chart */}
        <div className="pro-card p-10 flex flex-col lg:flex-row items-center gap-12">
            <div className="w-full lg:w-1/2 h-[400px] relative">
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <PieIcon className="w-8 h-8 text-indigo-500/20 mb-2" />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-[4px]">Distribution</span>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie
                        data={categoryData.length > 0 ? categoryData : [{ name: 'Empty', value: 1 }]}
                        cx="50%"
                        cy="50%"
                        innerRadius={110}
                        outerRadius={140}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                    >
                        {categoryData.length > 0 ? (
                        categoryData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))
                        ) : (
                        <Cell fill="rgba(255,255,255,0.05)" />
                        )}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            <div className="w-full lg:w-1/2 space-y-8">
                <div>
                    <h3 className="text-2xl font-bold text-white tracking-tight mb-2 uppercase tracking-tighter">Category Split</h3>
                    <p className="text-slate-500 text-sm font-medium">Visual breakdown of your expenditure sectors.</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    {categoryData.map((entry, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all">
                            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                            <div className="flex-1 min-w-0">
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest truncate">{entry.name}</p>
                                <p className="text-sm font-bold text-white">{formatCurrency(entry.value)}</p>
                            </div>
                        </div>
                    ))}
                    {categoryData.length === 0 && (
                        <p className="text-slate-600 italic text-sm col-span-2">No category data available for this period.</p>
                    )}
                </div>
            </div>
        </div>

      </div>
    </MainLayout>
  );
};