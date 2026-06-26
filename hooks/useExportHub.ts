'use client';

import { useState, useCallback, useMemo } from 'react';
import { Expense } from '@/types/expense';
import { useLocalStorage } from './useLocalStorage';
import {
  TabId,
  ExportTemplate,
  ExportRecord,
  ExportSchedule,
  DEFAULT_SCHEDULE,
  filterByDateRange,
  downloadCSV,
  downloadJSON,
  downloadPDF,
  makeRecord,
} from '@/utils/cloudExport';

// ── Integration state ─────────────────────────────────────────────────────────

interface ConnectedIntegration {
  detail: string;
  connectedAt: string;
}

interface ConnectFlow {
  id: string;
  input: string;
  status: 'form' | 'connecting';
}

// ── Email flow ────────────────────────────────────────────────────────────────

interface EmailFlow {
  templateId: string;
  address: string;
  status: 'idle' | 'sending' | 'sent';
}

// ── Sharing ───────────────────────────────────────────────────────────────────

interface ShareState {
  link: string | null;
  copied: boolean;
  showQR: boolean;
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useExportHub(allExpenses: Expense[]) {
  // ── Persistent state ──
  const [history, setHistory] = useLocalStorage<ExportRecord[]>('export-hub-history', []);
  const [schedule, setSchedule] = useLocalStorage<ExportSchedule>(
    'export-hub-schedule',
    DEFAULT_SCHEDULE
  );
  const [connections, setConnections] = useLocalStorage<Record<string, ConnectedIntegration>>(
    'export-hub-connections',
    {}
  );

  // ── UI state ──
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('templates');
  const [connectFlow, setConnectFlow] = useState<ConnectFlow | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [emailFlow, setEmailFlow] = useState<EmailFlow | null>(null);
  const [share, setShare] = useState<ShareState>({ link: null, copied: false, showQR: false });
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [scheduleSaved, setScheduleSaved] = useState(false);

  // ── Derived ──
  const getTemplateExpenses = useCallback(
    (t: ExportTemplate) => filterByDateRange(allExpenses, t.dateRange),
    [allExpenses]
  );

  const connectedCount = useMemo(() => Object.keys(connections).length, [connections]);

  // ── Hub open / close ──
  const open = useCallback(() => {
    setActiveTab('templates');
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setConnectFlow(null);
    setEmailFlow(null);
  }, []);

  // ── Template export ──
  const exportTemplate = useCallback(
    async (template: ExportTemplate) => {
      const expenses = filterByDateRange(allExpenses, template.dateRange);
      setExportingId(template.id);
      await new Promise<void>((r) => setTimeout(r, 600));

      const slug = template.id;
      if (template.format === 'csv') downloadCSV(expenses, `${slug}.csv`);
      else if (template.format === 'json') downloadJSON(expenses, `${slug}.json`);
      else downloadPDF(expenses, template.name);

      setHistory((prev) => [
        makeRecord(template.name, template.format, expenses, 'download'),
        ...prev.slice(0, 49),
      ]);
      setExportingId(null);
    },
    [allExpenses, setHistory]
  );

  // ── Email send ──
  const openEmailFlow = useCallback((templateId: string) => {
    setEmailFlow({ templateId, address: '', status: 'idle' });
  }, []);

  const closeEmailFlow = useCallback(() => setEmailFlow(null), []);

  const setEmailAddress = useCallback(
    (address: string) =>
      setEmailFlow((prev) => (prev ? { ...prev, address } : null)),
    []
  );

  const sendEmail = useCallback(async () => {
    if (!emailFlow || !emailFlow.address.trim()) return;
    const template = allExpenses; // just need to know we have something to send
    void template;

    setEmailFlow((prev) => prev && { ...prev, status: 'sending' });
    await new Promise<void>((r) => setTimeout(r, 1500));

    // Find the template to build history record
    const { templateId, address } = emailFlow;
    setHistory((prev) => {
      // We don't have the template object here, so use templateId as name
      const record = makeRecord(
        templateId,
        'pdf',
        allExpenses.slice(0, 5), // approximate
        'email',
        address
      );
      return [record, ...prev.slice(0, 49)];
    });

    setEmailFlow((prev) => prev && { ...prev, status: 'sent' });
    setTimeout(() => setEmailFlow(null), 2500);
  }, [emailFlow, allExpenses, setHistory]);

  // ── Integrations ──
  const startConnect = useCallback((id: string) => {
    setConnectFlow({ id, input: '', status: 'form' });
  }, []);

  const setConnectInput = useCallback(
    (input: string) =>
      setConnectFlow((prev) => (prev ? { ...prev, input } : null)),
    []
  );

  const authorizeConnect = useCallback(async () => {
    if (!connectFlow) return;
    setConnectFlow((prev) => prev && { ...prev, status: 'connecting' });
    await new Promise<void>((r) => setTimeout(r, 1800));
    setConnections((prev) => ({
      ...prev,
      [connectFlow.id]: {
        detail: connectFlow.input.trim() || 'Connected',
        connectedAt: new Date().toISOString(),
      },
    }));
    setConnectFlow(null);
  }, [connectFlow, setConnections]);

  const cancelConnect = useCallback(() => setConnectFlow(null), []);

  const disconnectIntegration = useCallback(
    (id: string) =>
      setConnections((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      }),
    [setConnections]
  );

  const syncIntegration = useCallback(
    async (id: string) => {
      setSyncingId(id);
      await new Promise<void>((r) => setTimeout(r, 1600));
      setConnections((prev) => ({
        ...prev,
        [id]: { ...prev[id], connectedAt: new Date().toISOString() },
      }));
      setHistory((prev) => [
        makeRecord('All Expenses', 'csv', allExpenses, 'cloud', id),
        ...prev.slice(0, 49),
      ]);
      setSyncingId(null);
    },
    [allExpenses, setConnections, setHistory]
  );

  // ── Sharing ──
  const generateShareLink = useCallback(() => {
    const id = Math.random().toString(36).slice(2, 10);
    setShare({ link: `https://exptrack.app/share/${id}`, copied: false, showQR: false });
  }, []);

  const copyLink = useCallback(async () => {
    if (!share.link) return;
    await navigator.clipboard.writeText(share.link).catch(() => {});
    setShare((prev) => ({ ...prev, copied: true }));
    setTimeout(() => setShare((prev) => ({ ...prev, copied: false })), 2000);
  }, [share.link]);

  const toggleQR = useCallback(
    () => setShare((prev) => ({ ...prev, showQR: !prev.showQR })),
    []
  );

  // ── Schedule ──
  const updateSchedule = useCallback(
    (updates: Partial<ExportSchedule>) => {
      setSchedule((prev) => ({ ...prev, ...updates }));
      setScheduleSaved(false);
    },
    [setSchedule]
  );

  const saveSchedule = useCallback(async () => {
    await new Promise<void>((r) => setTimeout(r, 700));
    setScheduleSaved(true);
    setTimeout(() => setScheduleSaved(false), 3000);
  }, []);

  // ── History ──
  const clearHistory = useCallback(() => setHistory([]), [setHistory]);

  return {
    // Hub
    isOpen,
    open,
    close,
    activeTab,
    setActiveTab,
    // Expenses
    allExpenses,
    getTemplateExpenses,
    // Template export
    exportTemplate,
    exportingId,
    // Email
    emailFlow,
    openEmailFlow,
    closeEmailFlow,
    setEmailAddress,
    sendEmail,
    // Integrations
    connections,
    connectedCount,
    connectFlow,
    startConnect,
    setConnectInput,
    authorizeConnect,
    cancelConnect,
    disconnectIntegration,
    syncIntegration,
    syncingId,
    // Share
    share,
    generateShareLink,
    copyLink,
    toggleQR,
    // Schedule
    schedule,
    updateSchedule,
    saveSchedule,
    scheduleSaved,
    // History
    history,
    clearHistory,
  };
}

export type ExportHubValues = ReturnType<typeof useExportHub>;
