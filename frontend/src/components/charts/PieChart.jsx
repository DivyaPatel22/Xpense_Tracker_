import React from 'react';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';
import { COLORS } from '../../utils/colors';

export const ExpensePieChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="text-center text-gray-500 p-8">No data available</div>;
  }

  const CHART_COLORS = [
    COLORS.expense,
    COLORS.warning,
    COLORS.info,
    COLORS.primary,
    COLORS.border,
  ];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};