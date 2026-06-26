'use client';

import { Search, X, ArrowUpDown } from 'lucide-react';
import { ExpenseFilter, CATEGORIES, ExpenseCategory } from '@/types/expense';

interface ExpenseFiltersProps {
  filter: ExpenseFilter;
  onFilterChange: (updates: Partial<ExpenseFilter>) => void;
  onReset: () => void;
  count: number;
}

const inputClass =
  'px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors placeholder-gray-400';

export default function ExpenseFilters({
  filter,
  onFilterChange,
  onReset,
  count,
}: ExpenseFiltersProps) {
  const hasActiveFilters =
    filter.startDate || filter.endDate || filter.category !== 'All' || filter.searchQuery;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-3">
      {/* Row 1: Search + Category + Dates + Clear */}
      <div className="flex flex-wrap gap-2">
        {/* Search */}
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={filter.searchQuery}
            onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
            placeholder="Search expenses…"
            className={`${inputClass} w-full pl-9 pr-3`}
          />
          {filter.searchQuery && (
            <button
              onClick={() => onFilterChange({ searchQuery: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category */}
        <select
          value={filter.category}
          onChange={(e) =>
            onFilterChange({ category: e.target.value as ExpenseCategory | 'All' })
          }
          className={`${inputClass} min-w-[148px]`}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {/* Date range */}
        <input
          type="date"
          value={filter.startDate}
          onChange={(e) => onFilterChange({ startDate: e.target.value })}
          className={`${inputClass} w-36`}
          title="From date"
        />
        <input
          type="date"
          value={filter.endDate}
          onChange={(e) => onFilterChange({ endDate: e.target.value })}
          className={`${inputClass} w-36`}
          title="To date"
        />

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Row 2: Result count + Sort */}
      <div className="flex items-center justify-between pt-0.5">
        <p className="text-sm text-gray-500">
          <span className="font-medium text-gray-900">{count}</span>{' '}
          result{count !== 1 ? 's' : ''}
          {hasActiveFilters && ' (filtered)'}
        </p>

        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-500">Sort:</span>
          <select
            value={`${filter.sortField}-${filter.sortDirection}`}
            onChange={(e) => {
              const [field, direction] = e.target.value.split('-');
              onFilterChange({
                sortField: field as ExpenseFilter['sortField'],
                sortDirection: direction as ExpenseFilter['sortDirection'],
              });
            }}
            className="text-xs font-medium text-gray-700 bg-transparent border-0 focus:outline-none cursor-pointer"
          >
            <option value="date-desc">Date (Newest first)</option>
            <option value="date-asc">Date (Oldest first)</option>
            <option value="amount-desc">Amount (High → Low)</option>
            <option value="amount-asc">Amount (Low → High)</option>
            <option value="category-asc">Category (A–Z)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
