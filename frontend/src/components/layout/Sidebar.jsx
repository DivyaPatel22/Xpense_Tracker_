import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  TrendingDown, 
  TrendingUp, 
  Target, 
  BarChart3, 
  User, 
  LogOut, 
  Users, 
  Megaphone, 
  ShieldAlert,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const Sidebar = () => {
  const location = useLocation();
  const { isAdmin, logout } = useAuth();
  
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    return saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', isCollapsed);
  }, [isCollapsed]);

  const isActive = (path) => location.pathname === path;

  const userMenu = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/expenses', icon: TrendingDown, label: 'Expenses' },
    { path: '/income', icon: TrendingUp, label: 'Income' },
    { path: '/budgets', icon: Target, label: 'Budgets' },
    { path: '/reports', icon: BarChart3, label: 'Reports' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  const adminMenu = [
    { path: '/admin', icon: LayoutDashboard, label: 'Admin Panel' },
    { path: '/admin/users', icon: Users, label: 'Users' },
    { path: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
    { path: '/admin/security-logs', icon: ShieldAlert, label: 'Security Logs' },
  ];

  const menuItems = isAdmin ? adminMenu : userMenu;

  return (
    <aside className={`${isCollapsed ? 'w-20' : 'w-60'} bg-[#0f172a]/80 backdrop-blur-xl border-r border-indigo-500/10 min-h-screen p-4 flex flex-col sticky top-0 h-screen z-50 transition-all duration-300 ease-in-out`}>
      {/* Logo Section */}
      <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} mb-12 mt-2 px-2`}>
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-[0_4px_15px_rgba(99,102,241,0.3)]">
          <TrendingUp className="text-white w-6 h-6" />
        </div>
        {!isCollapsed && (
          <h1 className="text-xl font-bold text-white tracking-tight whitespace-nowrap">
            Xpense<span className="text-indigo-400"> Tracker</span>
          </h1>
        )}
      </div>

      {/* Navigation */}
      <nav className="space-y-1 flex-1 overflow-y-auto no-scrollbar">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link 
              key={item.path} 
              to={item.path} 
              title={isCollapsed ? item.label : ''}
              className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-4 py-2.5 rounded-lg transition-all duration-200 group ${
                active 
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 shadow-[0_4px_15px_rgba(99,102,241,0.1)]' 
                  : 'text-slate-500 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`} />
              {!isCollapsed && <span className="text-xs font-bold tracking-tight whitespace-nowrap uppercase tracking-[1px]">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Control */}
      <div className="mt-auto pt-6 border-t border-white/5 space-y-2">
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center justify-center w-full h-10 rounded-lg bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white border border-white/5 transition-all"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4 mr-2" />}
          {!isCollapsed && <span className="text-[9px] font-bold uppercase tracking-[2px]">Collapse</span>}
        </button>

        <button 
          onClick={logout} 
          className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/5 transition-all w-full`}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!isCollapsed && <span className="text-[9px] font-bold uppercase tracking-[2px]">Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};