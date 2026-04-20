import React from 'react';
import { LineChart, Line, CartesianGrid, Tooltip, Legend, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { COLORS } from '../../utils/colors';

export const SpendingTrendLineChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="text-center text-gray-500 p-8">No data available</div>;
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip contentStyle={{ backgroundColor: COLORS.light, border: `1px solid ${COLORS.border}` }} />
          <Legend />
          <Line type="monotone" dataKey="spent" stroke={COLORS.expense} strokeWidth={2} />
          <Line type="monotone" dataKey="budget" stroke={COLORS.primary} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};