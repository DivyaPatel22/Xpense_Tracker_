import React, { useState, useEffect, useMemo } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { reportService } from '../../services/report';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { BarChart3, PieChart as PieIcon, Calendar, ArrowUpRight, ArrowDownRight, Download, RefreshCw } from 'lucide-react';
import { formatCurrency } from '../../utils/formatting';

export const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [monthlyData, setMonthlyData] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [monthlyRes, categoryRes] = await Promise.all([
        reportService.getMonthlyReport(),
        reportService.getCategoryReport()
      ]);

      setMonthlyData(monthlyRes.data || null);
      setCategoryData(Array.isArray(categoryRes.data?.items) ? categoryRes.data.items : (Array.isArray(categoryRes.data) ? categoryRes.data : []));
    } catch (err) {
      setError('Connection issue. Retrying...');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type) => {
    try {
      const response = type === 'csv' ? await reportService.exportCSV() : await reportService.exportPDF();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report-${new Date().getTime()}.${type === 'csv' ? 'csv' : 'pdf'}`);
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      alert(`Export Failed: ${err.message}`);
    }
  };

  const barData = useMemo(() => {
    if (!monthlyData) return [];
    return [
      { name: 'Income', Value: Number(monthlyData?.income || 0), type: 'Income' },
      { name: 'Expenses', Value: Number(monthlyData?.expenses || 0), type: 'Expenses' }
    ];
  }, [monthlyData]);

  const COLORS = ['#6366f1', '#818cf8', '#4f46e5', '#3b82f6', '#60a5fa', '#1e40af'];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0f172a] border border-white/10 p-4 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-500 mb-2">{payload[0].payload.name || 'Value'}</p>
          <p className="text-lg font-bold text-white tracking-tighter">{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <MainLayout>
      <div className="p-8 space-y-10 animate-fade-in max-w-7xl mx-auto">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Financial Reports</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">Detailed analysis of your income and spending.</p>
          </div>
          <div className="flex gap-4">
             <button 
              onClick={fetchData}
              className="p-3 bg-[#0f172a]/50 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-all backdrop-blur-md"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button 
              onClick={() => handleExport('pdf')}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold uppercase tracking-[2px] shadow-lg shadow-indigo-600/20 transition-all"
            >
              <Download className="w-4 h-4 mr-2 inline" /> Export Report
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-500 font-bold text-[10px] uppercase tracking-widest">
            {error}
          </div>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="pro-card p-8 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[2px]">Net Balance</p>
                <div className={`p-2 rounded-lg ${(monthlyData?.net >= 0) ? 'bg-indigo-500/10 text-indigo-400' : 'bg-red-500/10 text-red-400'}`}>
                  {monthlyData?.net >= 0 ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                </div>
              </div>
              <p className="text-4xl font-bold text-white mt-6 tracking-tighter">{loading ? '...' : formatCurrency(monthlyData?.net || 0)}</p>
            </div>
            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-8">Monthly Surplus/Deficit</p>
          </div>

          <div className="pro-card p-8 flex flex-col justify-between border-indigo-500/10 bg-indigo-500/[0.01]">
            <div>
              <div className="flex justify-between items-start">
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[2px]">Top Category</p>
                <div className="p-2 bg-indigo-600/10 text-indigo-400 rounded-lg">
                  <PieIcon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-4xl font-bold text-white mt-6 tracking-tighter truncate">{loading ? '...' : (categoryData[0]?.category_name || 'N/A')}</p>
            </div>
            <p className="text-[10px] text-indigo-500/60 font-bold uppercase tracking-widest mt-8">
              {categoryData[0] ? `${(Number(categoryData[0].percentage) || 0).toFixed(1)}% of total spending` : 'No data available'}
            </p>
          </div>

          <div className="pro-card p-8 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[2px]">Report Period</p>
                <div className="p-2 bg-slate-500/10 text-slate-400 rounded-lg">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>
              <p className="text-4xl font-bold text-white mt-6 tracking-tighter">{monthlyData?.period || 'Current Month'}</p>
            </div>
            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-8">Active Analysis Cycle</p>
          </div>
        </div>

        {/* Visual Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="pro-card h-[500px] flex flex-col p-8">
            <h3 className="text-sm font-bold text-white mb-10 flex items-center gap-3 uppercase tracking-widest">
              <BarChart3 className="w-4 h-4 text-indigo-500" /> Income vs Expenses
            </h3>
            <div className="flex-1 w-full translate-x-[-15px]">
               <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" stroke="#475569" fontSize={9} fontWeight="bold" axisLine={false} tickLine={false} dy={10} />
                  <YAxis stroke="#475569" fontSize={9} fontWeight="bold" axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                  <Bar dataKey="Value" radius={[8, 8, 0, 0]} barSize={50}>
                    {barData.map((entry, index) => (
                      <Cell key={index} fill={entry.type === 'Income' ? '#6366f1' : '#94a3b8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pro-card h-[500px] flex flex-col p-8">
             <h3 className="text-sm font-bold text-white mb-10 flex items-center gap-3 uppercase tracking-widest">
              <PieIcon className="w-4 h-4 text-indigo-500" /> Spending Distribution
            </h3>
            <div className="flex-1 w-full flex items-center justify-center">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="45%"
                      innerRadius={100}
                      outerRadius={140}
                      paddingAngle={5}
                      dataKey="total_amount"
                      stroke="none"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend 
                      verticalAlign="bottom" 
                      align="center" 
                      iconType="circle"
                      formatter={(value) => <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-2">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-slate-600 text-[10px] font-bold uppercase tracking-[4px] italic">No distribution data</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};