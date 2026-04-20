import React from 'react';
import { BarChart, Bar, CartesianGrid, Tooltip, Legend, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { COLORS } from '../../utils/colors';

export const IncomeVsExpenseBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="text-center text-gray-500 p-8">No data available</div>;
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip contentStyle={{ backgroundColor: COLORS.light, border: `1px solid ${COLORS.border}` }} />
          <Legend />
          <Bar dataKey="income" fill={COLORS.info} />
          <Bar dataKey="expenses" fill={COLORS.expense} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};