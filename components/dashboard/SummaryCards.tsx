'use client';

import { TrendingUp, Calendar, BarChart2, Tag } from 'lucide-react';
import { ExpenseSummary } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';

interface SummaryCardsProps {
  summary: ExpenseSummary;
}

export default function SummaryCards({ summary }: SummaryCardsProps) {
  const cards = [
    {
      title: 'Total Spending',
      value: formatCurrency(summary.total),
      icon: TrendingUp,
      iconColor: 'text-indigo-600',
      iconBg: 'bg-indigo-50',
      sub: `${summary.count} expense${summary.count !== 1 ? 's' : ''} tracked`,
    },
    {
      title: 'This Month',
      value: formatCurrency(summary.monthlyTotal),
      icon: Calendar,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50',
      sub: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
    },
    {
      title: 'Avg per Expense',
      value: formatCurrency(summary.averageExpense),
      icon: BarChart2,
      iconColor: 'text-violet-600',
      iconBg: 'bg-violet-50',
      sub: 'Per transaction',
    },
    {
      title: 'Top Category',
      value: summary.topCategory ?? 'None yet',
      icon: Tag,
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-50',
      sub: summary.topCategory
        ? `${formatCurrency(summary.categoryBreakdown[summary.topCategory] ?? 0)} spent`
        : 'Start adding expenses',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between mb-3">
            <p className="text-sm font-medium text-gray-500">{card.title}</p>
            <div className={`w-9 h-9 ${card.iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}>
              <card.icon className={`w-4 h-4 ${card.iconColor}`} />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1 truncate">{card.value}</p>
          <p className="text-xs text-gray-500">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
