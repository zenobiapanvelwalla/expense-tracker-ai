'use client';

import { useMemo, useState, useCallback } from 'react';
import { Expense, ExpenseCategory, CATEGORIES } from '@/types/expense';
import {
  ExportFormat,
  ExportOptions,
  applyExportFilter,
  runCSVExport,
  runJSONExport,
  runPDFExport,
} from '@/utils/exportEngines';

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

export interface ExportModalValues {
  isOpen: boolean;
  format: ExportFormat;
  filename: string;
  startDate: string;
  endDate: string;
  selectedCategories: ExpenseCategory[];
  isExporting: boolean;
  filteredExpenses: Expense[];
  totalAmount: number;
  open: () => void;
  close: () => void;
  setFormat: (v: ExportFormat) => void;
  setFilename: (v: string) => void;
  setStartDate: (v: string) => void;
  setEndDate: (v: string) => void;
  toggleCategory: (cat: ExpenseCategory) => void;
  toggleAllCategories: () => void;
  doExport: () => Promise<void>;
}

export function useExportModal(allExpenses: Expense[]): ExportModalValues {
  const [isOpen, setIsOpen] = useState(false);
  const [format, setFormatState] = useState<ExportFormat>('csv');
  const [filename, setFilenameState] = useState(`expenses-${todayString()}`);
  const [startDate, setStartDateState] = useState('');
  const [endDate, setEndDateState] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ExpenseCategory[]>([...CATEGORIES]);
  const [isExporting, setIsExporting] = useState(false);

  const exportOptions: ExportOptions = useMemo(
    () => ({ startDate, endDate, categories: selectedCategories }),
    [startDate, endDate, selectedCategories]
  );

  const filteredExpenses = useMemo(
    () => applyExportFilter(allExpenses, exportOptions),
    [allExpenses, exportOptions]
  );

  const totalAmount = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
    [filteredExpenses]
  );

  const open = useCallback(() => {
    setFormatState('csv');
    setFilenameState(`expenses-${todayString()}`);
    setStartDateState('');
    setEndDateState('');
    setSelectedCategories([...CATEGORIES]);
    setIsExporting(false);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    if (!isExporting) setIsOpen(false);
  }, [isExporting]);

  const setFormat = useCallback((v: ExportFormat) => setFormatState(v), []);
  const setFilename = useCallback((v: string) => setFilenameState(v), []);
  const setStartDate = useCallback((v: string) => setStartDateState(v), []);
  const setEndDate = useCallback((v: string) => setEndDateState(v), []);

  const toggleCategory = useCallback((cat: ExpenseCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }, []);

  const toggleAllCategories = useCallback(() => {
    setSelectedCategories((prev) =>
      prev.length === CATEGORIES.length ? [] : [...CATEGORIES]
    );
  }, []);

  const doExport = useCallback(async () => {
    if (filteredExpenses.length === 0 || selectedCategories.length === 0) return;
    setIsExporting(true);
    await new Promise<void>((r) => setTimeout(r, 500));
    const ext = format;
    const fullFilename = `${filename || 'expenses'}.${ext}`;
    try {
      if (format === 'csv') runCSVExport(filteredExpenses, fullFilename);
      else if (format === 'json') runJSONExport(filteredExpenses, fullFilename);
      else runPDFExport(filteredExpenses, fullFilename);
    } finally {
      setIsExporting(false);
      setIsOpen(false);
    }
  }, [format, filename, filteredExpenses, selectedCategories.length]);

  return {
    isOpen,
    format,
    filename,
    startDate,
    endDate,
    selectedCategories,
    isExporting,
    filteredExpenses,
    totalAmount,
    open,
    close,
    setFormat,
    setFilename,
    setStartDate,
    setEndDate,
    toggleCategory,
    toggleAllCategories,
    doExport,
  };
}
