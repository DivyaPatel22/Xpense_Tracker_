import React, { useState, useEffect } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { ShieldAlert, Activity, RefreshCw, Globe, Clock, User as UserIcon } from 'lucide-react';
import { adminService } from '../../services/admin';

export const SecurityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getSecurityLogs({ limit: 50 });
      setLogs(response.data?.items || response.data || []);
    } catch (err) {
      setError('Connection failure. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  const getEventStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'success': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'failed': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'warning': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default: return 'bg-white/5 text-slate-400 border-white/5';
    }
  };

  return (
    <MainLayout>
      <div className="p-8 space-y-10 animate-fade-in max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Security Logs</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">Real-time monitoring of system access and security events.</p>
          </div>
          <button 
            onClick={loadLogs} 
            disabled={loading}
            className="flex items-center gap-3 bg-[#0f172a]/50 border border-white/10 text-slate-400 px-6 py-3 rounded-xl font-bold text-[10px] uppercase tracking-[2px] hover:text-white transition-all disabled:opacity-50 backdrop-blur-md"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Logs
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-500 font-bold text-[10px] uppercase tracking-widest">
            {error}
          </div>
        )}

        <div className="pro-card overflow-hidden">
          <div className="p-8 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-4 uppercase tracking-[2px]">
              <ShieldAlert className="w-4 h-4 text-red-500" /> Event Stream
            </h3>
            <span className="text-[9px] font-bold uppercase tracking-[2px] text-slate-500 px-3 py-1 bg-white/5 border border-white/10 rounded-lg">Recent 50 Events</span>
          </div>
          
          <div className="overflow-x-auto">
            {loading ? (
               <div className="py-32 flex flex-col items-center gap-6">
                 <RefreshCw className="w-10 h-10 animate-spin text-indigo-500" />
                 <p className="text-slate-500 font-bold uppercase tracking-[2px] text-[10px]">Loading activity logs...</p>
               </div>
            ) : logs.length > 0 ? (
              <table className="w-full text-left">
                <thead className="bg-white/[0.02] text-slate-500 uppercase text-[10px] font-bold tracking-[2px] border-b border-white/5">
                  <tr>
                    <th className="px-8 py-4">Event Type</th>
                    <th className="px-8 py-4">IP Address</th>
                    <th className="px-8 py-4">Timestamp</th>
                    <th className="px-8 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="px-8 py-6">
                         <div className="flex items-start gap-4">
                           <div className="mt-1 p-2.5 bg-white/5 rounded-xl border border-white/5">
                             <Activity className="w-4 h-4 text-indigo-400" />
                           </div>
                           <div>
                             <p className="text-white font-bold tracking-tight text-base uppercase">{log.event_type || log.action || 'Event'}</p>
                             <p className="text-xs text-slate-500 mt-1 max-w-sm font-medium opacity-80">{log.description || 'System generated event'}</p>
                             {log.user_id && (
                               <div className="inline-flex items-center gap-2 mt-3 text-[9px] text-indigo-400 font-bold uppercase tracking-widest bg-indigo-500/5 px-2.5 py-1 rounded-lg border border-indigo-500/10">
                                 <UserIcon className="w-3 h-3" /> User: {log.user_id.slice(0, 8)}
                               </div>
                             )}
                           </div>
                         </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2.5 text-slate-500 font-medium text-xs">
                          <Globe className="w-3.5 h-3.5 opacity-50" />
                          <span className="tracking-tight">{log.ip_address || '127.0.0.1'}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-slate-500">
                        <div className="flex items-center gap-2.5 text-xs font-medium">
                          <Clock className="w-3.5 h-3.5 opacity-50" />
                          <span>{new Date(log.created_at).toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-bold border uppercase tracking-[2px] ${getEventStyle(log.status)}`}>
                          {log.status || 'INFO'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-32 text-center">
                <ShieldAlert className="w-12 h-12 text-slate-800 mx-auto mb-4 opacity-20" />
                <p className="text-slate-600 font-bold uppercase tracking-[2px] italic">No logs detected</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};