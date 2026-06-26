'use client';

import { Receipt } from 'lucide-react';
import { Expense, ExpenseFilter } from '@/types/expense';
import ExpenseItem from './ExpenseItem';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';

interface ExpenseListProps {
  expenses: Expense[];
  filter: ExpenseFilter;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  onAddNew: () => void;
}

export default function ExpenseList({
  expenses,
  filter,
  onEdit,
  onDelete,
  onAddNew,
}: ExpenseListProps) {
  const hasFilters =
    filter.startDate || filter.endDate || filter.category !== 'All' || filter.searchQuery;

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <EmptyState
          icon={Receipt}
          title={hasFilters ? 'No matching expenses' : 'No expenses yet'}
          description={
            hasFilters
              ? 'Try adjusting your filters to find what you\'re looking for.'
              : 'Start tracking your spending by adding your first expense.'
          }
          action={
            !hasFilters ? (
              <Button onClick={onAddNew}>Add Your First Expense</Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="divide-y divide-gray-100">
        {expenses.map((expense) => (
          <ExpenseItem
            key={expense.id}
            expense={expense}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
