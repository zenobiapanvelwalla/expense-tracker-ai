'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieChartIcon, Flame } from 'lucide-react';
import {
  ExpenseSummary,
  Expense,
  CATEGORY_COLORS,
  CATEGORY_EMOJIS,
  ExpenseCategory,
} from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { calculateBudgetStreak } from '@/utils/streak';

interface MonthlyInsightsProps {
  summary: ExpenseSummary;
  expenses: Expense[];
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

const STREAK_GOAL_DAYS = 30;

export default function MonthlyInsights({ summary, expenses }: MonthlyInsightsProps) {
  const data = Object.entries(summary.categoryBreakdown)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([category, amount]) => ({
      name: category,
      value: amount ?? 0,
      fill: CATEGORY_COLORS[category as ExpenseCategory],
    }))
    .sort((a, b) => b.value - a.value);

  const top3 = data.slice(0, 3);
  const { streak } = calculateBudgetStreak(expenses);
  const streakProgress = Math.min(100, (streak / STREAK_GOAL_DAYS) * 100);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="mb-5 pb-4 border-b border-dashed border-gray-300">
        <h2 className="text-lg font-bold text-gray-900">Monthly Insights</h2>
        <p className="text-sm text-gray-500">Spending this month, at a glance</p>
      </div>

      {data.length > 0 ? (
        <>
          <div className="relative w-full flex justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={92}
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
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="bg-white px-3 py-1.5 rounded-md text-sm font-semibold text-gray-900 shadow-sm border border-gray-100">
                Spending
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {top3.map((item) => (
              <div key={item.name} className="flex items-center gap-3">
                <span
                  className="w-1 h-6 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.fill }}
                />
                <span className="text-base leading-none">
                  {CATEGORY_EMOJIS[item.name as ExpenseCategory]}
                </span>
                <span className="text-sm text-gray-700 flex-1">{item.name}</span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatCurrency(item.value)}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="h-[200px] flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <PieChartIcon className="w-6 h-6 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">No data yet</p>
        </div>
      )}

      <div className="mt-6 border border-dashed border-gray-300 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-gray-700">Budget Streak</p>
          <Flame className="w-4 h-4 text-amber-500" />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-baseline gap-1.5 flex-shrink-0">
            <span className="text-3xl font-bold text-emerald-600">{streak}</span>
            <span className="text-sm text-gray-500">day{streak !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${streakProgress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
