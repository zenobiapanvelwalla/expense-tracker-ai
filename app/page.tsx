'use client';

import { useState } from 'react';
import { Plus, Globe } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useExpenses } from '@/hooks/useExpenses';
import { useExportHub } from '@/hooks/useExportHub';
import SummaryCards from '@/components/dashboard/SummaryCards';
import RecentExpenses from '@/components/dashboard/RecentExpenses';
import ExpenseModal from '@/components/expenses/ExpenseModal';
import ExportHub from '@/components/export/ExportHub';
import Button from '@/components/ui/Button';
import { Expense } from '@/types/expense';

const SpendingChart = dynamic(() => import('@/components/dashboard/SpendingChart'), {
  ssr: false,
  loading: () => <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[316px] animate-pulse" />,
});

const CategoryChart = dynamic(() => import('@/components/dashboard/CategoryChart'), {
  ssr: false,
  loading: () => <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[316px] animate-pulse" />,
});

export default function Dashboard() {
  const { expenses, summary, addExpense, isLoaded } = useExpenses();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const hub = useExportHub(expenses);

  const handleSave = (data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    addExpense(data);
  };

  if (!isLoaded) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Export Hub trigger — distinctive "connected service" button */}
          <button
            onClick={hub.open}
            className="group flex items-center gap-2 px-3.5 py-2 rounded-lg border border-gray-200 bg-white hover:border-indigo-300 hover:bg-indigo-50 text-sm font-medium text-gray-600 hover:text-indigo-700 transition-all shadow-sm"
          >
            <div className="relative">
              <Globe className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-white" />
            </div>
            Export Hub
          </button>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <SummaryCards summary={summary} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
        <div className="lg:col-span-2">
          <SpendingChart summary={summary} />
        </div>
        <div>
          <CategoryChart summary={summary} />
        </div>
      </div>

      {/* Recent expenses */}
      <div className="mt-6">
        <RecentExpenses expenses={expenses} />
      </div>

      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
      />

      <ExportHub {...hub} />
    </div>
  );
}
