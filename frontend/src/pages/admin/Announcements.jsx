import React, { useState, useEffect } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { Megaphone, Plus, RefreshCw, X, Send, Calendar } from 'lucide-react';
import { adminService } from '../../services/admin';
import { useToast } from '../../components/common/Toast';

export const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', message: '', type: 'info' });
  const { addToast } = useToast();

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getAnnouncements();
      const data = response.data?.items || response.data || [];
      setAnnouncements(data);
    } catch (err) {
      setError('Connection failure. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await adminService.createAnnouncement(newPost);
      addToast('Announcement posted successfully');
      setNewPost({ title: '', message: '', type: 'info' });
      setShowModal(false);
      loadAnnouncements();
    } catch (err) {
      addToast("Failed to post announcement", "error");
    }
  };

  return (
    <MainLayout>
      <div className="p-8 space-y-10 animate-fade-in relative max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Announcements</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">Post and manage platform-wide announcements.</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-xl font-bold text-[10px] uppercase tracking-[2px] shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" /> New Announcement
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-500 font-bold text-[10px] uppercase tracking-widest">
            {error}
          </div>
        )}

        <div className="pro-card overflow-hidden">
          <div className="p-8 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
            <h3 className="text-sm font-bold text-white flex items-center gap-4 uppercase tracking-[2px]">
              <Megaphone className="w-4 h-4 text-indigo-400" /> Current Announcements
            </h3>
            <button onClick={loadAnnouncements} className="text-slate-500 hover:text-white transition-colors">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className="p-8">
             {loading ? (
                <div className="flex flex-col items-center py-20 text-slate-500 gap-4">
                  <RefreshCw className="animate-spin text-indigo-500 w-8 h-8" />
                  <p className="text-[10px] font-bold uppercase tracking-[2px]">Loading announcements...</p>
                </div>
             ) : announcements.length > 0 ? (
                <div className="space-y-6">
                  {announcements.map(ann => (
                    <div key={ann.id} className="bg-white/[0.01] p-8 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="text-white font-bold text-lg tracking-tight group-hover:text-indigo-400 transition-colors">{ann.title}</h4>
                        <div className="flex items-center gap-2 text-[9px] font-bold tracking-[2px] text-slate-500 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                           <Calendar className="w-3 h-3" />
                           {new Date(ann.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <p className="text-slate-400 text-sm leading-relaxed font-medium">{ann.message}</p>
                    </div>
                  ))}
                </div>
             ) : (
                <div className="py-20 text-center text-slate-600 font-bold uppercase tracking-[3px] border-2 border-dashed border-white/5 rounded-3xl">
                  No announcements found
                </div>
             )}
          </div>
        </div>

        {/* Create Modal */}
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
            <div className="pro-card w-full max-w-lg p-10 relative overflow-y-auto max-h-[90vh] shadow-2xl bg-[#0f172a] backdrop-blur-2xl no-scrollbar">
              <div className="flex justify-between items-center mb-8 sticky top-0 bg-[#0f172a] z-10 pb-2">
                <h3 className="text-xl font-bold text-white tracking-tight uppercase tracking-[2px]">New Announcement</h3>
                <button onClick={() => setShowModal(false)} className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreate} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[2px] ml-1">Title</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:border-indigo-500 outline-none transition-all font-bold"
                    placeholder="Enter announcement title"
                    value={newPost.title}
                    onChange={e => setNewPost({...newPost, title: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[2px] ml-1">Message</label>
                  <textarea 
                    rows="5"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-indigo-500 outline-none transition-all font-medium resize-none"
                    placeholder="Type your message here..."
                    value={newPost.message}
                    onChange={e => setNewPost({...newPost, message: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[2px] ml-1">Priority Type</label>
                  <select 
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:border-indigo-500 outline-none transition-all font-bold"
                    value={newPost.type}
                    onChange={e => setNewPost({...newPost, type: e.target.value})}
                  >
                    <option value="info">Information (Standard)</option>
                    <option value="warning">Warning (Alert)</option>
                    <option value="error">Critical (Urgent)</option>
                    <option value="success">Success (Update)</option>
                  </select>
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-bold uppercase tracking-[2px] text-[10px] hover:bg-white/10 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold uppercase tracking-[2px] text-[10px] shadow-lg shadow-indigo-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Send className="w-3 h-3" /> Post
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};