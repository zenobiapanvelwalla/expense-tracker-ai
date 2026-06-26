'use client';

import { useEffect } from 'react';
import {
  X,
  Download,
  FileSpreadsheet,
  Braces,
  Printer,
  Loader2,
  Check,
  Calendar,
  FileText,
} from 'lucide-react';
import { clsx } from 'clsx';
import { CATEGORIES, CATEGORY_CLASSES, Expense, ExpenseCategory } from '@/types/expense';
import { ExportFormat } from '@/utils/exportEngines';
import { formatCurrency } from '@/utils/currency';
import Button from '@/components/ui/Button';

interface ExportModalProps {
  isOpen: boolean;
  format: ExportFormat;
  filename: string;
  startDate: string;
  endDate: string;
  selectedCategories: ExpenseCategory[];
  isExporting: boolean;
  filteredExpenses: Expense[];
  totalAmount: number;
  close: () => void;
  setFormat: (v: ExportFormat) => void;
  setFilename: (v: string) => void;
  setStartDate: (v: string) => void;
  setEndDate: (v: string) => void;
  toggleCategory: (cat: ExpenseCategory) => void;
  toggleAllCategories: () => void;
  doExport: () => Promise<void>;
}

const FORMAT_OPTIONS: {
  id: ExportFormat;
  label: string;
  icon: React.ElementType;
  desc: string;
}[] = [
  { id: 'csv', label: 'CSV', icon: FileSpreadsheet, desc: 'Excel & Google Sheets' },
  { id: 'json', label: 'JSON', icon: Braces, desc: 'Structured data' },
  { id: 'pdf', label: 'PDF', icon: Printer, desc: 'Print-ready report' },
];

const PREVIEW_LIMIT = 8;

function formatPreviewDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ExportModal({
  isOpen,
  format,
  filename,
  startDate,
  endDate,
  selectedCategories,
  isExporting,
  filteredExpenses,
  totalAmount,
  close,
  setFormat,
  setFilename,
  setStartDate,
  setEndDate,
  toggleCategory,
  toggleAllCategories,
  doExport,
}: ExportModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isExporting) close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, isExporting, close]);

  if (!isOpen) return null;

  const previewRows = filteredExpenses.slice(0, PREVIEW_LIMIT);
  const overflowCount = filteredExpenses.length - previewRows.length;
  const allSelected = selectedCategories.length === CATEGORIES.length;
  const canExport = filteredExpenses.length > 0 && selectedCategories.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => !isExporting && close()}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center">
              <Download className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <h2 id="export-modal-title" className="text-base font-semibold text-gray-900">
                Export Expenses
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">Configure and download your data</p>
            </div>
          </div>
          <button
            onClick={close}
            disabled={isExporting}
            className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors disabled:opacity-40"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* Left panel: Options */}
          <div className="w-[272px] shrink-0 border-r border-gray-100 overflow-y-auto p-5 space-y-6">

            {/* Format */}
            <section>
              <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Format
              </h3>
              <div className="space-y-2">
                {FORMAT_OPTIONS.map(({ id, label, icon: Icon, desc }) => {
                  const active = format === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setFormat(id)}
                      disabled={isExporting}
                      className={clsx(
                        'w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border-2 text-left transition-all disabled:opacity-50',
                        active
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      )}
                    >
                      <div
                        className={clsx(
                          'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                          active ? 'bg-indigo-100' : 'bg-gray-100'
                        )}
                      >
                        <Icon
                          className={clsx('w-4 h-4', active ? 'text-indigo-600' : 'text-gray-400')}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div
                          className={clsx(
                            'text-sm font-semibold',
                            active ? 'text-indigo-700' : 'text-gray-700'
                          )}
                        >
                          {label}
                        </div>
                        <div className="text-xs text-gray-400">{desc}</div>
                      </div>
                      {active && (
                        <div className="w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Date Range */}
            <section>
              <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Calendar className="w-3 h-3" />
                Date Range
              </h3>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">From</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    disabled={isExporting}
                    max={endDate || undefined}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">To</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    disabled={isExporting}
                    min={startDate || undefined}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors disabled:opacity-50"
                  />
                </div>
              </div>
            </section>

            {/* Categories */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3 h-3" />
                  Categories
                </h3>
                <button
                  onClick={toggleAllCategories}
                  disabled={isExporting}
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-medium disabled:opacity-50 transition-colors"
                >
                  {allSelected ? 'Deselect all' : 'Select all'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      disabled={isExporting}
                      className={clsx(
                        'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all disabled:opacity-50',
                        isSelected
                          ? CATEGORY_CLASSES[cat]
                          : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'
                      )}
                    >
                      <div
                        className={clsx(
                          'w-3 h-3 rounded-sm border-[1.5px] shrink-0 flex items-center justify-center transition-colors',
                          isSelected ? 'border-current' : 'border-gray-300'
                        )}
                      >
                        {isSelected && <Check className="w-2 h-2" />}
                      </div>
                      {cat}
                    </button>
                  );
                })}
              </div>
              {selectedCategories.length === 0 && (
                <p className="mt-2 text-xs text-red-500">Select at least one category</p>
              )}
            </section>

            {/* Filename */}
            <section>
              <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Filename
              </h3>
              <div className="flex items-stretch">
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  disabled={isExporting}
                  placeholder="expenses"
                  className="flex-1 min-w-0 px-3 py-2 border border-gray-200 rounded-l-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors disabled:opacity-50"
                />
                <span className="px-2.5 py-2 bg-gray-50 border border-l-0 border-gray-200 rounded-r-lg text-xs text-gray-400 flex items-center">
                  .{format}
                </span>
              </div>
            </section>
          </div>

          {/* Right panel: Preview */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

            {/* Preview header */}
            <div className="px-6 py-3.5 border-b border-gray-100 flex items-center justify-between shrink-0">
              <span className="text-sm font-medium text-gray-700">Data Preview</span>
              <span
                className={clsx(
                  'px-2.5 py-0.5 rounded-full text-xs font-semibold',
                  filteredExpenses.length > 0
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-gray-100 text-gray-400'
                )}
              >
                {filteredExpenses.length} record{filteredExpenses.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Table area */}
            <div className="flex-1 overflow-y-auto">
              {filteredExpenses.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-12 text-center px-6">
                  <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mb-3">
                    <FileText className="w-5 h-5 text-gray-300" />
                  </div>
                  <p className="text-sm font-medium text-gray-500">No records match your filters</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {selectedCategories.length === 0
                      ? 'Select at least one category'
                      : 'Try adjusting the date range or categories'}
                  </p>
                </div>
              ) : (
                <table className="w-full text-sm border-collapse">
                  <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-gray-100">
                      <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                        Date
                      </th>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                        Category
                      </th>
                      <th className="px-5 py-3 text-right text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                        Amount
                      </th>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((expense, i) => (
                      <tr
                        key={expense.id}
                        className={clsx(
                          'border-b border-gray-50',
                          i % 2 === 1 ? 'bg-gray-50/50' : 'bg-white'
                        )}
                      >
                        <td className="px-5 py-3 text-xs text-gray-500 whitespace-nowrap">
                          {formatPreviewDate(expense.date)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={clsx(
                              'px-2 py-0.5 rounded-md text-xs font-medium border',
                              CATEGORY_CLASSES[expense.category]
                            )}
                          >
                            {expense.category}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right font-semibold text-gray-900 tabular-nums whitespace-nowrap text-sm">
                          {formatCurrency(expense.amount)}
                        </td>
                        <td
                          className="px-5 py-3 text-xs text-gray-500 truncate"
                          style={{ maxWidth: '180px' }}
                        >
                          {expense.description}
                        </td>
                      </tr>
                    ))}
                    {overflowCount > 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-5 py-3 text-center text-xs text-gray-400 italic"
                        >
                          … and {overflowCount} more record{overflowCount !== 1 ? 's' : ''}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {/* Summary stats strip */}
            {filteredExpenses.length > 0 && (
              <div className="shrink-0 px-5 py-3.5 border-t border-gray-100 bg-gray-50/60">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-[11px] text-gray-400 uppercase tracking-wide font-medium">
                      Records
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">
                      {filteredExpenses.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 uppercase tracking-wide font-medium">
                      Total
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">
                      {formatCurrency(totalAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 uppercase tracking-wide font-medium">
                      Avg / Record
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">
                      {formatCurrency(totalAmount / filteredExpenses.length)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between shrink-0 bg-white">
          <p className="text-sm text-gray-500">
            {!canExport ? (
              <span className="text-amber-600">
                {selectedCategories.length === 0
                  ? 'Select at least one category to export'
                  : 'No records match your filters'}
              </span>
            ) : (
              <>
                Exporting{' '}
                <span className="font-semibold text-gray-700">{filteredExpenses.length}</span>{' '}
                record{filteredExpenses.length !== 1 ? 's' : ''}{' '}
                <span className="text-gray-400">·</span>{' '}
                <span className="font-semibold text-gray-700">{formatCurrency(totalAmount)}</span>
              </>
            )}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={close} disabled={isExporting}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => { doExport(); }}
              disabled={isExporting || !canExport}
              className="min-w-[140px]"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Exporting…
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export as {format.toUpperCase()}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
