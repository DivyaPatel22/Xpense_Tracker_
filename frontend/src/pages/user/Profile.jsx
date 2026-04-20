import React, { useState } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { useAuth } from '../../hooks/useAuth';
import { userService } from '../../services/user';
import { User, Mail, Shield, Bell, Globe, Camera, Edit2, Check, X } from 'lucide-react';
import { useToast } from '../../components/common/Toast';

export const Profile = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    avatar_url: user?.avatar_url || ''
  });
  const [loading, setLoading] = useState(false);

  // New interactive states
  const [notifications, setNotifications] = useState({
    budget: true,
    reports: false
  });

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await userService.updateProfile(formData);
      addToast('Profile updated successfully');
      setIsEditing(false);
      window.location.reload(); 
    } catch (error) {
      addToast('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleNotification = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    addToast(`${key === 'budget' ? 'Budget alerts' : 'Monthly reports'} updated`);
  };

  return (
    <MainLayout>
      <div className="p-8 space-y-10 animate-fade-in max-w-7xl mx-auto">
        
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Account Profile</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">Manage your personal information and security.</p>
          </div>
          {!isEditing && (
            <button 
              onClick={() => setIsEditing(true)}
              className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-[2px] hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2"
            >
              <Edit2 className="w-3.5 h-3.5" /> Edit Profile
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* User Info Card */}
          <div className="lg:col-span-1 pro-card flex flex-col items-center text-center p-12 border-b-2 border-b-indigo-500">
            <div className="relative group">
              <div className="w-40 h-40 rounded-3xl bg-indigo-600/5 border border-white/10 flex items-center justify-center overflow-hidden mb-8 shadow-2xl backdrop-blur-xl transition-all">
                {formData.avatar_url ? (
                   <img src={formData.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                   <User className="w-16 h-16 text-indigo-400/50" />
                )}
              </div>
              {isEditing && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-8 opacity-0 group-hover:opacity-100 transition-all">
                  <Camera className="text-white w-8 h-8" />
                </div>
              )}
            </div>
            
            {!isEditing ? (
              <>
                <h3 className="text-2xl font-bold text-white tracking-tight leading-none mb-2">{user?.name}</h3>
                <p className="text-[9px] font-bold tracking-[3px] text-slate-500 uppercase">{user?.role === 'admin' ? 'Administrator' : 'Verified Member'}</p>
              </>
            ) : (
              <div className="w-full space-y-4 animate-fade-in">
                <div className="space-y-1.5 text-left">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest ml-1">Display Name</label>
                  <input 
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:border-indigo-500 outline-none"
                    placeholder="Enter name"
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest ml-1">Photo URL</label>
                  <input 
                    type="text"
                    value={formData.avatar_url}
                    onChange={(e) => setFormData({...formData, avatar_url: e.target.value})}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:border-indigo-500 outline-none"
                    placeholder="https://..."
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <button 
                    onClick={handleUpdate}
                    disabled={loading}
                    className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-[2px] hover:bg-indigo-500 transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? 'Saving...' : <><Check className="w-3 h-3" /> Save</>}
                  </button>
                  <button 
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({ name: user?.name || '', avatar_url: user?.avatar_url || '' });
                    }}
                    className="px-4 py-2.5 bg-white/5 border border-white/10 text-white rounded-xl text-[10px] font-bold uppercase tracking-[2px] hover:bg-white/10 transition-all"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
            
            {!isEditing && (
              <div className="w-full mt-10 space-y-4 text-left bg-white/[0.02] p-6 rounded-2xl border border-white/5">
                <div className="flex items-center gap-4 text-slate-400">
                  <div className="p-2 bg-white/5 rounded-lg border border-white/5"><Mail className="w-3.5 h-3.5" /></div>
                  <span className="text-xs font-medium truncate">{user?.email}</span>
                </div>
                <div className="flex items-center gap-4 text-slate-400">
                  <div className="p-2 bg-white/5 rounded-lg border border-white/5"><Globe className="w-3.5 h-3.5" /></div>
                  <span className="text-xs font-medium">Currency: {user?.currency || 'INR'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Settings Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="pro-card p-10">
              <h3 className="text-sm font-bold text-white mb-8 flex items-center gap-4 uppercase tracking-[2px]">
                <Shield className="w-4 h-4 text-indigo-400" /> Security
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-6 rounded-2xl bg-white/[0.01] border border-white/5 hover:bg-white/[0.03] transition-all group">
                  <div>
                    <p className="text-white font-bold text-sm tracking-tight">Master Password</p>
                    <p className="text-[9px] text-slate-500 font-bold tracking-widest uppercase mt-1">Status: Active</p>
                  </div>
                  <button 
                    onClick={() => addToast('Password update initiated', 'info')}
                    className="px-5 py-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white rounded-lg text-[9px] font-bold tracking-widest uppercase transition-all"
                  >
                    Update
                  </button>
                </div>
                <div className="flex items-center justify-between p-6 rounded-2xl bg-white/[0.01] border border-white/5 hover:bg-white/[0.03] transition-all group">
                  <div>
                    <p className="text-white font-bold text-sm tracking-tight">Two-Factor Auth</p>
                    <p className="text-[9px] text-red-500 font-bold tracking-widest uppercase mt-1">Status: Disabled</p>
                  </div>
                  <button 
                    onClick={() => addToast('2FA setup is currently restricted', 'warning')}
                    className="px-5 py-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg text-[9px] font-bold tracking-widest uppercase transition-all"
                  >
                    Enable
                  </button>
                </div>
              </div>
            </div>

            <div className="pro-card p-10">
              <h3 className="text-sm font-bold text-white mb-8 flex items-center gap-4 uppercase tracking-[2px]">
                <Bell className="w-4 h-4 text-amber-400" /> Notifications
              </h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between group">
                  <span className="text-slate-400 font-bold text-xs tracking-tight uppercase tracking-widest">Budget Breach Alerts</span>
                  <div 
                    onClick={() => toggleNotification('budget')}
                    className={`w-12 h-6 rounded-full relative cursor-pointer transition-all duration-300 ${notifications.budget ? 'bg-indigo-600 shadow-lg shadow-indigo-600/20' : 'bg-white/10'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${notifications.budget ? 'right-1' : 'left-1'}`}></div>
                  </div>
                </div>
                <div className="flex items-center justify-between group">
                  <span className="text-slate-400 font-bold text-xs tracking-tight uppercase tracking-widest">Monthly Reports</span>
                  <div 
                    onClick={() => toggleNotification('reports')}
                    className={`w-12 h-6 rounded-full relative cursor-pointer transition-all duration-300 ${notifications.reports ? 'bg-indigo-600 shadow-lg shadow-indigo-600/20' : 'bg-white/10'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${notifications.reports ? 'right-1' : 'left-1'}`}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </MainLayout>
  );
};