import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MonthlyData } from '../../types';

interface MonthlyTrendChartProps {
  data: MonthlyData[];
}

export const MonthlyTrendChart: React.FC<MonthlyTrendChartProps> = ({ data }) => {
  if (data.length === 0) {
    return <p className="text-gray-500 dark:text-gray-400 text-center py-8">No data available</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis dataKey="month" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
        <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
        <Tooltip
          contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#F3F4F6' }}
        />
        <Legend />
        <Line type="monotone" dataKey="debited" stroke="#EF4444" strokeWidth={2} name="Spent" />
        <Line type="monotone" dataKey="credited" stroke="#10B981" strokeWidth={2} name="Income" />
      </LineChart>
    </ResponsiveContainer>
  );
};
