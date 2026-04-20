import React, { useState, useEffect } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { adminService } from '../../services/admin';
import { Users, Shield, ShieldAlert, Search, RefreshCw, UserCheck, UserX } from 'lucide-react';
import { useToast } from '../../components/common/Toast';

export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const { addToast } = useToast();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getUsers();
      setUsers(response.data?.items || []);
    } catch (err) {
      setError('Connection failure. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (userId, currentStatus) => {
    const newStatus = currentStatus ? 'inactive' : 'active';
    try {
      await adminService.updateUserStatus(userId, newStatus);
      addToast(`User marked as ${newStatus}`);
      loadUsers();
    } catch (err) {
      addToast("Failed to update status", "error");
    }
  };

  const handleRoleChange = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;

    try {
      await adminService.updateUserRole(user.id, newRole);
      addToast(`Role updated to ${newRole}`);
      loadUsers();
    } catch (err) {
      addToast("Failed to update role", "error");
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(search.toLowerCase()) || 
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="p-8 space-y-10 animate-fade-in max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">User Management</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">Manage user accounts, roles, and status.</p>
          </div>
          <button 
            onClick={loadUsers}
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

        <div className="pro-card overflow-hidden">
          <div className="p-8 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-4 uppercase tracking-[2px]">
              <Users className="w-4 h-4 text-indigo-400" /> All Users
            </h3>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search users..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white pl-12 pr-6 py-3 rounded-xl focus:outline-none focus:border-indigo-500 outline-none transition-all text-sm font-medium placeholder:text-slate-700"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] uppercase bg-white/[0.02] text-slate-500 font-bold tracking-[2px] border-b border-white/5">
                <tr>
                  <th className="px-8 py-4">User</th>
                  <th className="px-8 py-4">Role</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4">Activity</th>
                  <th className="px-8 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-8 py-20 text-center">
                       <RefreshCw className="w-8 h-8 animate-spin text-indigo-500 mx-auto" />
                       <p className="mt-4 text-slate-500 text-[10px] font-bold uppercase tracking-[2px]">Updating list...</p>
                    </td>
                  </tr>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="group hover:bg-white/[0.01] transition-colors">
                      <td className="px-8 py-6">
                        <p className="font-bold text-white text-base tracking-tight">{user.name}</p>
                        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">{user.email}</p>
                      </td>
                      <td className="px-8 py-6">
                        <button 
                          onClick={() => handleRoleChange(user)}
                          className={`flex items-center gap-2 text-[10px] font-bold tracking-[2px] uppercase transition-colors ${user.role === 'admin' ? 'text-indigo-400' : 'text-slate-500 hover:text-white'}`}
                        >
                          {user.role === 'admin' ? <ShieldAlert className="w-3.5 h-3.5"/> : <Shield className="w-3.5 h-3.5"/>}
                          {user.role === 'admin' ? 'Admin' : 'User'}
                        </button>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-bold tracking-[2px] uppercase border ${user.is_active ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex gap-6">
                           <div className="text-left">
                             <p className="text-[8px] text-slate-600 font-bold tracking-widest uppercase mb-1">Expenses</p>
                             <p className="text-white font-bold text-xs">{user.total_expenses || 0}</p>
                           </div>
                           <div className="text-left">
                             <p className="text-[8px] text-slate-600 font-bold tracking-widest uppercase mb-1">Income</p>
                             <p className="text-white font-bold text-xs">{user.total_income || 0}</p>
                           </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <button 
                          onClick={() => handleStatusChange(user.id, user.is_active)}
                          className={`p-2.5 rounded-xl transition-all ${user.is_active ? 'bg-red-500/5 text-red-500/50 hover:bg-red-500 hover:text-white hover:shadow-lg hover:shadow-red-500/20' : 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white hover:shadow-lg hover:shadow-indigo-500/20'}`}
                        >
                          {user.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-8 py-20 text-center text-slate-600 font-bold uppercase tracking-[2px]">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};