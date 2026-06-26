'use client';

import Link from 'next/link';
import { ArrowRight, Receipt } from 'lucide-react';
import { Expense } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/date';
import Badge from '@/components/ui/Badge';

interface RecentExpensesProps {
  expenses: Expense[];
}

export default function RecentExpenses({ expenses }: RecentExpensesProps) {
  const recent = expenses.slice(0, 5);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Recent Expenses</h3>
          <p className="text-sm text-gray-500">Your latest transactions</p>
        </div>
        <Link
          href="/expenses"
          className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          View all
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      {recent.length > 0 ? (
        <div className="divide-y divide-gray-50">
          {recent.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Badge category={expense.category} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {expense.description}
                  </p>
                  <p className="text-xs text-gray-500">{formatDate(expense.date)}</p>
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-900 ml-4 flex-shrink-0">
                {formatCurrency(expense.amount)}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <Receipt className="w-6 h-6 text-gray-300" />
          </div>
          <p className="text-sm text-gray-500">No expenses yet</p>
          <p className="text-xs text-gray-400 mt-1">Click &ldquo;Add Expense&rdquo; to get started</p>
        </div>
      )}
    </div>
  );
}
