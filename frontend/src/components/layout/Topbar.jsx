import React from 'react';
import { useAuth } from '../../hooks/useAuth';

export const Topbar = ({ period, setPeriod }) => {
  const { user } = useAuth();
  return (
    <div className="bg-light border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-30">
      <div>
        <h2 className="text-lg font-semibold text-charcoal">Dashboard</h2>
        <p className="text-sm text-gray-500">Welcome, {user?.name}</p>
      </div>
      <select value={period} onChange={(e) => setPeriod(e.target.value)} className="bg-surface text-charcoal px-4 py-2 rounded-lg border border-border">
        <option value="week">This Week</option>
        <option value="month">This Month</option>
        <option value="year">This Year</option>
      </select>
    </div>
  );
};