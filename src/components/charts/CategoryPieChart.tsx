import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CategoryData } from '../../types';

interface CategoryPieChartProps {
  data: CategoryData[];
}

const COLORS = [
  '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6',
  '#EC4899', '#14B8A6', '#F97316', '#06B6D4', '#84CC16'
];

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ data }) => {
  if (data.length === 0) {
    return <p className="text-gray-500 dark:text-gray-400 text-center py-8">No data available</p>;
  }

  // Show top 8 categories, group rest as "Others"
  const topCategories = data.slice(0, 8);
  const othersValue = data.slice(8).reduce((sum, cat) => sum + cat.value, 0);

  const chartData = othersValue > 0
    ? [...topCategories, { name: 'Others', value: othersValue, count: 0 }]
    : topCategories;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData as any}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#F3F4F6' }}
          formatter={(value: number) => `₹${value.toLocaleString()}`}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};
