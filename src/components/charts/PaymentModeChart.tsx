import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { PaymentModeData } from '../../types';

interface PaymentModeChartProps {
  data: PaymentModeData[];
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export const PaymentModeChart: React.FC<PaymentModeChartProps> = ({ data }) => {
  if (data.length === 0) {
    return <p className="text-gray-500 dark:text-gray-400 text-center py-8">No data available</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis type="number" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
        <YAxis dataKey="name" type="category" stroke="#9CA3AF" style={{ fontSize: '12px' }} width={100} />
        <Tooltip
          contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#F3F4F6' }}
          formatter={(value: number) => `₹${value.toLocaleString()}`}
        />
        <Bar dataKey="amount" radius={[0, 8, 8, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};
