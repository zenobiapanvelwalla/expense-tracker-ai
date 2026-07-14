'use client';

import dynamic from 'next/dynamic';
import { useExpenses } from '@/hooks/useExpenses';

const MonthlyInsights = dynamic(() => import('@/components/dashboard/MonthlyInsights'), {
  ssr: false,
  loading: () => (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[560px] animate-pulse" />
  ),
});

export default function InsightsPage() {
  const { expenses, summary, isLoaded } = useExpenses();

  if (!isLoaded) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Insights</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your spending patterns this month</p>
      </div>

      <MonthlyInsights summary={summary} expenses={expenses} />
    </div>
  );
}
