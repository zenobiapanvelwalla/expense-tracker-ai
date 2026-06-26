'use client';

import { useState } from 'react';
import { Plus, Download } from 'lucide-react';
import { useExpenses } from '@/hooks/useExpenses';
import ExpenseFilters from '@/components/expenses/ExpenseFilters';
import ExpenseList from '@/components/expenses/ExpenseList';
import ExpenseModal from '@/components/expenses/ExpenseModal';
import Button from '@/components/ui/Button';
import { Expense } from '@/types/expense';
import { exportToCSV } from '@/utils/export';
import { formatCurrency } from '@/utils/currency';

export default function ExpensesPage() {
  const {
    expenses,
    filteredExpenses,
    filter,
    updateFilter,
    resetFilter,
    addExpense,
    updateExpense,
    deleteExpense,
    isLoaded,
  } = useExpenses();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const openAdd = () => {
    setEditingExpense(null);
    setIsModalOpen(true);
  };

  const openEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingExpense(null);
  };

  const handleSave = (data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingExpense) {
      updateExpense(editingExpense.id, data);
    } else {
      addExpense(data);
    }
  };

  const handleExport = () => {
    exportToCSV(
      filteredExpenses,
      `expenses-${new Date().toISOString().slice(0, 10)}.csv`
    );
  };

  if (!isLoaded) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const filteredTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const isFiltered = filteredExpenses.length !== expenses.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {expenses.length} total expense{expenses.length !== 1 ? 's' : ''}
            {isFiltered && ` · ${filteredExpenses.length} shown`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {filteredExpenses.length > 0 && (
            <Button variant="secondary" onClick={handleExport} size="md">
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
          )}
          <Button onClick={openAdd}>
            <Plus className="w-4 h-4" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* Filters */}
      <ExpenseFilters
        filter={filter}
        onFilterChange={updateFilter}
        onReset={resetFilter}
        count={filteredExpenses.length}
      />

      {/* Filtered total */}
      {filteredExpenses.length > 0 && (
        <div className="mt-3 mb-1 flex justify-end">
          <p className="text-sm text-gray-500">
            {isFiltered ? 'Filtered total' : 'Total'}:{' '}
            <span className="font-semibold text-gray-900">{formatCurrency(filteredTotal)}</span>
          </p>
        </div>
      )}

      {/* Expense list */}
      <div className="mt-3">
        <ExpenseList
          expenses={filteredExpenses}
          filter={filter}
          onEdit={openEdit}
          onDelete={deleteExpense}
          onAddNew={openAdd}
        />
      </div>

      <ExpenseModal
        isOpen={isModalOpen}
        onClose={handleClose}
        onSave={handleSave}
        expense={editingExpense}
      />
    </div>
  );
}
