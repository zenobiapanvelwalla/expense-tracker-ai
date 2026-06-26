'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart2 } from 'lucide-react';
import { ExpenseSummary } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';

interface SpendingChartProps {
  summary: ExpenseSummary;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
        <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
        <p className="text-sm font-semibold text-indigo-600">
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export default function SpendingChart({ summary }: SpendingChartProps) {
  const hasData = summary.monthlyBreakdown.some((m) => m.amount > 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm h-full">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-gray-900">Monthly Spending</h3>
        <p className="text-sm text-gray-500">Last 6 months</p>
      </div>
      {hasData ? (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={summary.monthlyBreakdown}
            margin={{ top: 5, right: 5, bottom: 5, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `$${v}`}
              width={50}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#eef2ff' }} />
            <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[220px] flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <BarChart2 className="w-6 h-6 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">Add expenses to see your spending trends</p>
        </div>
      )}
    </div>
  );
}
