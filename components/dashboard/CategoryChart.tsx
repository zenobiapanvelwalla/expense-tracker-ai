'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { ExpenseSummary, CATEGORY_COLORS, ExpenseCategory } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';

interface CategoryChartProps {
  summary: ExpenseSummary;
}

interface TooltipPayloadItem {
  name: string;
  value: number;
  payload: { fill: string };
}

interface TooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

const CustomTooltip = ({ active, payload }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
        <p className="text-xs font-medium text-gray-700 mb-1">{payload[0].name}</p>
        <p className="text-sm font-semibold" style={{ color: payload[0].payload.fill }}>
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export default function CategoryChart({ summary }: CategoryChartProps) {
  const data = Object.entries(summary.categoryBreakdown)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([category, amount]) => ({
      name: category,
      value: amount ?? 0,
      fill: CATEGORY_COLORS[category as ExpenseCategory],
    }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm h-full">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-gray-900">By Category</h3>
        <p className="text-sm text-gray-500">All time breakdown</p>
      </div>
      {data.length > 0 ? (
        <>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={72}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-2">
            {data.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-sm text-gray-600 truncate">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900 ml-2 flex-shrink-0">
                  {formatCurrency(item.value)}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="h-[160px] flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <PieChartIcon className="w-6 h-6 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">No data yet</p>
        </div>
      )}
    </div>
  );
}
