'use client';

import { useState, useCallback, useMemo } from 'react';
import { Expense, ExpenseCategory, ExpenseFilter, ExpenseSummary } from '@/types/expense';
import { useLocalStorage } from './useLocalStorage';

function generateId(): string {
  return `exp_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 9)}`;
}

const DEFAULT_FILTER: ExpenseFilter = {
  startDate: '',
  endDate: '',
  category: 'All',
  searchQuery: '',
  sortField: 'date',
  sortDirection: 'desc',
};

export function useExpenses() {
  const [expenses, setExpenses, isLoaded] = useLocalStorage<Expense[]>('expense-tracker-data', []);
  const [filter, setFilter] = useState<ExpenseFilter>(DEFAULT_FILTER);

  const addExpense = useCallback(
    (data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const newExpense: Expense = {
        ...data,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      };
      setExpenses((prev) => [newExpense, ...prev]);
      return newExpense;
    },
    [setExpenses]
  );

  const updateExpense = useCallback(
    (id: string, data: Partial<Omit<Expense, 'id' | 'createdAt'>>) => {
      setExpenses((prev) =>
        prev.map((expense) =>
          expense.id === id
            ? { ...expense, ...data, updatedAt: new Date().toISOString() }
            : expense
        )
      );
    },
    [setExpenses]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      setExpenses((prev) => prev.filter((expense) => expense.id !== id));
    },
    [setExpenses]
  );

  const filteredExpenses = useMemo(() => {
    let result = [...expenses];

    if (filter.startDate) {
      result = result.filter((e) => e.date >= filter.startDate);
    }
    if (filter.endDate) {
      result = result.filter((e) => e.date <= filter.endDate);
    }
    if (filter.category !== 'All') {
      result = result.filter((e) => e.category === filter.category);
    }
    if (filter.searchQuery) {
      const query = filter.searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.description.toLowerCase().includes(query) ||
          e.category.toLowerCase().includes(query)
      );
    }

    result.sort((a, b) => {
      let comparison = 0;
      switch (filter.sortField) {
        case 'date':
          comparison = a.date.localeCompare(b.date);
          break;
        case 'amount':
          comparison = a.amount - b.amount;
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
      }
      return filter.sortDirection === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [expenses, filter]);

  const summary = useMemo((): ExpenseSummary => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    const monthlyTotal = expenses
      .filter((e) => {
        const date = new Date(e.date + 'T00:00:00');
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      })
      .reduce((sum, e) => sum + e.amount, 0);

    const categoryBreakdown = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Partial<Record<ExpenseCategory, number>>);

    const topCategory = Object.entries(categoryBreakdown).sort(
      ([, a], [, b]) => (b || 0) - (a || 0)
    )[0]?.[0] as ExpenseCategory | undefined;

    const monthlyBreakdown: Array<{ month: string; amount: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const monthName = d.toLocaleString('default', { month: 'short' });
      const year = d.getFullYear();
      const month = d.getMonth();
      const amount = expenses
        .filter((e) => {
          const expDate = new Date(e.date + 'T00:00:00');
          return expDate.getMonth() === month && expDate.getFullYear() === year;
        })
        .reduce((sum, e) => sum + e.amount, 0);
      monthlyBreakdown.push({ month: `${monthName} '${String(year).slice(-2)}`, amount });
    }

    return {
      total,
      monthlyTotal,
      averageExpense: expenses.length > 0 ? total / expenses.length : 0,
      count: expenses.length,
      topCategory: topCategory || null,
      categoryBreakdown,
      monthlyBreakdown,
    };
  }, [expenses]);

  const updateFilter = useCallback((updates: Partial<ExpenseFilter>) => {
    setFilter((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetFilter = useCallback(() => {
    setFilter(DEFAULT_FILTER);
  }, []);

  return {
    expenses,
    filteredExpenses,
    filter,
    updateFilter,
    resetFilter,
    addExpense,
    updateExpense,
    deleteExpense,
    summary,
    isLoaded,
  };
}
