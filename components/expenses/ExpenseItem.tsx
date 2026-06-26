'use client';

import { useState } from 'react';
import { Trash2, Pencil } from 'lucide-react';
import { Expense } from '@/types/expense';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/date';
import Badge from '@/components/ui/Badge';
import { clsx } from 'clsx';

interface ExpenseItemProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseItem({ expense, onEdit, onDelete }: ExpenseItemProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div
      className={clsx(
        'flex items-center justify-between px-5 py-4 transition-colors group',
        confirming ? 'bg-red-50' : 'hover:bg-gray-50'
      )}
    >
      {/* Left: category + info */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Badge category={expense.category} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">{expense.description}</p>
          <p className="text-xs text-gray-500 mt-0.5">{formatDate(expense.date)}</p>
        </div>
      </div>

      {/* Right: amount + actions */}
      <div className="flex items-center gap-3 ml-4 flex-shrink-0">
        <span className="text-sm font-semibold text-gray-900">
          {formatCurrency(expense.amount)}
        </span>

        {confirming ? (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-red-600 font-medium">Delete?</span>
            <button
              onClick={() => onDelete(expense.id)}
              className="px-2.5 py-1 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700 transition-colors"
            >
              Yes
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="px-2.5 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-200 transition-colors"
            >
              No
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(expense)}
              className="w-7 h-7 rounded-md hover:bg-gray-200 flex items-center justify-center transition-colors"
              title="Edit expense"
            >
              <Pencil className="w-3.5 h-3.5 text-gray-500" />
            </button>
            <button
              onClick={() => setConfirming(true)}
              className="w-7 h-7 rounded-md hover:bg-red-100 flex items-center justify-center transition-colors"
              title="Delete expense"
            >
              <Trash2 className="w-3.5 h-3.5 text-gray-500 group-hover:text-red-400" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
