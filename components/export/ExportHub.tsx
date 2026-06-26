'use client';

import { useEffect } from 'react';
import {
  X,
  Download,
  Globe,
  Clock,
  History,
  Layers,
  Mail,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Unplug,
  Copy,
  QrCode,
  Check,
  Send,
  Calendar,
  ChevronRight,
  Zap,
  Trash2,
  FileText,
  Box,
  Cloud,
  Hash,
  Table2,
} from 'lucide-react';
import { clsx } from 'clsx';
import {
  TEMPLATES,
  INTEGRATIONS,
  CloudIntegration,
  ExportRecord,
  ExportSchedule,
  nextScheduledDate,
  buildQRSVG,
} from '@/utils/cloudExport';
import { formatCurrency } from '@/utils/currency';
import Button from '@/components/ui/Button';
import { ExportHubValues } from '@/hooks/useExportHub';

// ── Icon map for integrations ─────────────────────────────────────────────────

const INTEGRATION_ICONS: Record<string, React.ElementType> = {
  'google-sheets': Table2,
  dropbox: Box,
  onedrive: Cloud,
  slack: Hash,
};

// ── Shared styles ─────────────────────────────────────────────────────────────

const SECTION_LABEL =
  'text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5';

const INPUT_CLASS =
  'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors';

// ── Tab definitions ───────────────────────────────────────────────────────────

const TABS: { id: ExportHubValues['activeTab']; label: string; icon: React.ElementType }[] = [
  { id: 'templates', label: 'Templates', icon: Layers },
  { id: 'integrations', label: 'Integrations', icon: Globe },
  { id: 'schedule', label: 'Schedule', icon: Clock },
  { id: 'history', label: 'History', icon: History },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function groupHistory(records: ExportRecord[]): { label: string; items: ExportRecord[] }[] {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekStart = todayStart - 6 * 86400000;

  const today: ExportRecord[] = [];
  const thisWeek: ExportRecord[] = [];
  const earlier: ExportRecord[] = [];

  records.forEach((r) => {
    const t = new Date(r.timestamp).getTime();
    if (t >= todayStart) today.push(r);
    else if (t >= weekStart) thisWeek.push(r);
    else earlier.push(r);
  });

  return [
    { label: 'Today', items: today },
    { label: 'This week', items: thisWeek },
    { label: 'Earlier', items: earlier },
  ].filter((g) => g.items.length > 0);
}

const FORMAT_ICON: Record<string, string> = {
  csv: '📋',
  json: '⚙️',
  pdf: '📄',
};

const DEST_LABEL: Record<string, string> = {
  download: 'Downloaded',
  email: 'Emailed',
  cloud: 'Synced',
};

// ─────────────────────────────────────────────────────────────────────────────
// Section: Templates
// ─────────────────────────────────────────────────────────────────────────────

function TemplatesSection({
  getTemplateExpenses,
  exportTemplate,
  exportingId,
  emailFlow,
  openEmailFlow,
  closeEmailFlow,
  setEmailAddress,
  sendEmail,
}: Pick<
  ExportHubValues,
  | 'getTemplateExpenses'
  | 'exportTemplate'
  | 'exportingId'
  | 'emailFlow'
  | 'openEmailFlow'
  | 'closeEmailFlow'
  | 'setEmailAddress'
  | 'sendEmail'
>) {
  return (
    <div className="p-5 space-y-3">
      <p className={SECTION_LABEL}>
        <Zap className="w-3 h-3" />
        Quick export templates
      </p>
      <p className="text-xs text-gray-400 -mt-2 mb-4">
        Pre-configured exports for common use cases. One click to download or send.
      </p>

      {TEMPLATES.map((t) => {
        const expenses = getTemplateExpenses(t);
        const isExporting = exportingId === t.id;
        const emailOpen = emailFlow?.templateId === t.id;

        return (
          <div
            key={t.id}
            className={clsx(
              'rounded-xl border p-4 transition-shadow hover:shadow-sm',
              t.accent
            )}
          >
            {/* Template header */}
            <div className="flex items-start gap-3">
              <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0', t.badgeBg)}>
                {t.badge}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-900">{t.name}</span>
                  <span className={clsx('text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded', t.badgeBg, t.labelColor)}>
                    {t.format}
                  </span>
                  <span className="text-[11px] text-gray-400 ml-auto shrink-0">
                    {expenses.length} records
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-0.5">{t.description}</p>
                <p className="text-[11px] text-gray-400 mt-0.5 italic">{t.hint}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => exportTemplate(t)}
                disabled={isExporting || expenses.length === 0}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                  expenses.length === 0
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300 hover:shadow-sm'
                )}
              >
                {isExporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                {isExporting ? 'Exporting…' : 'Export Now'}
              </button>

              <button
                onClick={() => (emailOpen ? closeEmailFlow() : openEmailFlow(t.id))}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:border-gray-300 hover:shadow-sm transition-all"
              >
                <Mail className="w-3.5 h-3.5" />
                Send Email
              </button>

              {expenses.length === 0 && (
                <span className="ml-auto self-center text-[10px] text-amber-600 font-medium">
                  No data for this range
                </span>
              )}
            </div>

            {/* Inline email form */}
            {emailOpen && (
              <div className="mt-3 pt-3 border-t border-black/5">
                {emailFlow?.status === 'sent' ? (
                  <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    Report sent to {emailFlow.address}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={emailFlow?.address ?? ''}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      placeholder="recipient@company.com"
                      className={clsx(INPUT_CLASS, 'flex-1 text-xs py-1.5')}
                    />
                    <button
                      onClick={sendEmail}
                      disabled={emailFlow?.status === 'sending' || !emailFlow?.address.trim()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    >
                      {emailFlow?.status === 'sending' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      {emailFlow?.status === 'sending' ? 'Sending…' : 'Send'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Section: Integrations
// ─────────────────────────────────────────────────────────────────────────────

function IntegrationsSection({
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
  share,
  generateShareLink,
  copyLink,
  toggleQR,
}: Pick<
  ExportHubValues,
  | 'connections'
  | 'connectedCount'
  | 'connectFlow'
  | 'startConnect'
  | 'setConnectInput'
  | 'authorizeConnect'
  | 'cancelConnect'
  | 'disconnectIntegration'
  | 'syncIntegration'
  | 'syncingId'
  | 'share'
  | 'generateShareLink'
  | 'copyLink'
  | 'toggleQR'
>) {
  return (
    <div className="p-5 space-y-6">
      {/* Connected services */}
      <div>
        <p className={SECTION_LABEL}>
          <Globe className="w-3 h-3" />
          Connected services
          {connectedCount > 0 && (
            <span className="ml-auto bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {connectedCount} active
            </span>
          )}
        </p>

        <div className="grid grid-cols-2 gap-3">
          {INTEGRATIONS.map((intg) => {
            const conn = connections[intg.id];
            const Icon = INTEGRATION_ICONS[intg.id] ?? Globe;
            const isSyncing = syncingId === intg.id;
            const isConnecting =
              connectFlow?.id === intg.id && connectFlow.status === 'connecting';
            const showForm = connectFlow?.id === intg.id && connectFlow.status === 'form';

            return (
              <div
                key={intg.id}
                className={clsx(
                  'rounded-xl border p-3.5 transition-all',
                  conn ? `${intg.accentBg} ${intg.accentBorder}` : 'bg-gray-50 border-gray-200'
                )}
              >
                {/* Header row */}
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className={clsx(
                      'w-7 h-7 rounded-lg flex items-center justify-center shrink-0',
                      conn ? 'bg-white shadow-sm' : 'bg-gray-200'
                    )}
                  >
                    <Icon className={clsx('w-3.5 h-3.5', conn ? intg.accentText : 'text-gray-400')} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={clsx('text-xs font-semibold truncate', conn ? 'text-gray-900' : 'text-gray-500')}>
                      {intg.name}
                    </p>
                    {conn ? (
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className={clsx('w-1.5 h-1.5 rounded-full', intg.dotColor)} />
                        <span className="text-[10px] text-gray-500">Connected</span>
                      </div>
                    ) : (
                      <p className="text-[10px] text-gray-400">{intg.tagline}</p>
                    )}
                  </div>
                </div>

                {/* Connected detail */}
                {conn && !showForm && (
                  <p className="text-[10px] text-gray-500 truncate mb-2.5">
                    {intg.connectedLabel}: <span className="font-medium">{conn.detail}</span>
                  </p>
                )}

                {/* Inline connect form */}
                {showForm && (
                  <div className="mb-2.5 space-y-1.5">
                    <input
                      type="text"
                      value={connectFlow.input}
                      onChange={(e) => setConnectInput(e.target.value)}
                      placeholder={intg.inputPlaceholder}
                      autoFocus
                      className={clsx(INPUT_CLASS, 'text-xs py-1.5')}
                    />
                    <div className="flex gap-1.5">
                      <button
                        onClick={authorizeConnect}
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-700 transition-colors"
                      >
                        <ChevronRight className="w-3 h-3" />
                        Authorize
                      </button>
                      <button
                        onClick={cancelConnect}
                        className="px-2 py-1 rounded-md text-[11px] text-gray-500 hover:bg-gray-200 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Actions */}
                {!showForm && (
                  <div className="flex gap-1.5 flex-wrap">
                    {conn ? (
                      <>
                        <button
                          onClick={() => syncIntegration(intg.id)}
                          disabled={isSyncing}
                          className={clsx(
                            'flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-white border shadow-sm transition-all',
                            intg.accentText,
                            intg.accentBorder
                          )}
                        >
                          <RefreshCw className={clsx('w-3 h-3', isSyncing && 'animate-spin')} />
                          {isSyncing ? 'Syncing…' : 'Sync'}
                        </button>
                        <button
                          onClick={() => disconnectIntegration(intg.id)}
                          className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-red-500 bg-white border border-red-200 shadow-sm hover:bg-red-50 transition-colors"
                        >
                          <Unplug className="w-3 h-3" />
                        </button>
                      </>
                    ) : isConnecting ? (
                      <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Authorizing…
                      </div>
                    ) : (
                      <button
                        onClick={() => startConnect(intg.id)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-indigo-600 bg-white border border-indigo-200 hover:bg-indigo-50 transition-colors"
                      >
                        <ChevronRight className="w-3 h-3" />
                        Connect
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Share section */}
      <div>
        <p className={SECTION_LABEL}>
          <Copy className="w-3 h-3" />
          Share &amp; collaborate
        </p>
        <p className="text-xs text-gray-400 mb-3">
          Generate a read-only shareable link to your expense report. Anyone with the link can view
          but not edit.
        </p>

        {share.link ? (
          <div className="space-y-3">
            {/* Link row */}
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl p-2.5">
              <Globe className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="text-xs text-gray-600 truncate flex-1 font-mono">{share.link}</span>
              <button
                onClick={copyLink}
                className={clsx(
                  'flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all shrink-0',
                  share.copied
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                )}
              >
                {share.copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {share.copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            {/* QR toggle */}
            <button
              onClick={toggleQR}
              className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
            >
              <QrCode className="w-3.5 h-3.5" />
              {share.showQR ? 'Hide QR code' : 'Show QR code'}
            </button>

            {/* QR code */}
            {share.showQR && (
              <div className="flex flex-col items-center gap-2 py-4">
                <div
                  className="rounded-2xl border border-gray-200 p-2 shadow-sm"
                  dangerouslySetInnerHTML={{ __html: buildQRSVG(share.link) }}
                />
                <p className="text-[10px] text-gray-400">Scan to open report</p>
              </div>
            )}
          </div>
        ) : (
          <Button variant="secondary" size="sm" onClick={generateShareLink} className="w-full">
            <Globe className="w-3.5 h-3.5" />
            Generate shareable link
          </Button>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Section: Schedule
// ─────────────────────────────────────────────────────────────────────────────

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function ScheduleSection({
  schedule,
  updateSchedule,
  saveSchedule,
  scheduleSaved,
}: Pick<ExportHubValues, 'schedule' | 'updateSchedule' | 'saveSchedule' | 'scheduleSaved'>) {
  const nextDate = nextScheduledDate(schedule);

  const selectClass = clsx(
    INPUT_CLASS,
    'appearance-none bg-white cursor-pointer'
  );

  return (
    <div className="p-5 space-y-6">
      {/* Enable toggle */}
      <div>
        <p className={SECTION_LABEL}>
          <Calendar className="w-3 h-3" />
          Automated backups
        </p>

        <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
          <div>
            <p className="text-sm font-medium text-gray-900">Scheduled exports</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {schedule.enabled ? 'Automatic exports are active' : 'Enable to export on a schedule'}
            </p>
          </div>
          <button
            onClick={() => updateSchedule({ enabled: !schedule.enabled })}
            className={clsx(
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 shrink-0',
              schedule.enabled ? 'bg-indigo-600' : 'bg-gray-300'
            )}
            role="switch"
            aria-checked={schedule.enabled}
          >
            <span
              className={clsx(
                'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
                schedule.enabled ? 'translate-x-6' : 'translate-x-1'
              )}
            />
          </button>
        </div>
      </div>

      {/* Config fields */}
      <div className={clsx('space-y-4 transition-opacity', !schedule.enabled && 'opacity-40 pointer-events-none')}>
        <p className={SECTION_LABEL}>Export settings</p>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Frequency</label>
            <select
              value={schedule.frequency}
              onChange={(e) =>
                updateSchedule({ frequency: e.target.value as ExportSchedule['frequency'] })
              }
              className={selectClass}
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Format</label>
            <select
              value={schedule.format}
              onChange={(e) =>
                updateSchedule({ format: e.target.value as ExportSchedule['format'] })
              }
              className={selectClass}
            >
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1.5">Send to email</label>
          <input
            type="email"
            value={schedule.email}
            onChange={(e) => updateSchedule({ email: e.target.value })}
            placeholder="you@company.com"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {schedule.frequency === 'weekly' ? (
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Day of week</label>
              <select
                value={schedule.dayOfWeek}
                onChange={(e) => updateSchedule({ dayOfWeek: Number(e.target.value) })}
                className={selectClass}
              >
                {DAY_NAMES.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Day of month</label>
              <select
                value={schedule.dayOfMonth}
                onChange={(e) => updateSchedule({ dayOfMonth: Number(e.target.value) })}
                className={selectClass}
              >
                {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Time</label>
            <input
              type="time"
              value={schedule.time}
              onChange={(e) => updateSchedule({ time: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={saveSchedule}
          className="w-full"
          disabled={schedule.enabled && !schedule.email.trim()}
        >
          {scheduleSaved ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Schedule saved
            </>
          ) : (
            <>
              <Calendar className="w-4 h-4" />
              Save schedule
            </>
          )}
        </Button>

        {/* Next run info */}
        {schedule.enabled && nextDate && (
          <div className="flex items-start gap-2.5 bg-indigo-50 border border-indigo-200 rounded-xl p-3.5">
            <Zap className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-indigo-800">Next scheduled export</p>
              <p className="text-xs text-indigo-600 mt-0.5">
                {nextDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}{' '}
                at{' '}
                {nextDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Section: History
// ─────────────────────────────────────────────────────────────────────────────

function HistorySection({
  history,
  clearHistory,
}: Pick<ExportHubValues, 'history' | 'clearHistory'>) {
  const groups = groupHistory(history);

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-8 text-center">
        <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mb-3">
          <FileText className="w-5 h-5 text-gray-300" />
        </div>
        <p className="text-sm font-medium text-gray-500">No exports yet</p>
        <p className="text-xs text-gray-400 mt-1">
          Export a template and your history will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <p className={clsx(SECTION_LABEL, 'mb-0')}>
          <History className="w-3 h-3" />
          {history.length} export{history.length !== 1 ? 's' : ''}
        </p>
        <button
          onClick={clearHistory}
          className="flex items-center gap-1 text-[11px] text-red-400 hover:text-red-500 font-medium transition-colors"
        >
          <Trash2 className="w-3 h-3" />
          Clear all
        </button>
      </div>

      <div className="space-y-5">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
              {group.label}
            </p>
            <div className="space-y-2">
              {group.items.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl px-3.5 py-3 hover:border-gray-200 transition-colors"
                >
                  <span className="text-base">{FORMAT_ICON[record.format] ?? '📁'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-900 truncate">
                        {record.templateName}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono uppercase shrink-0">
                        {record.format}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[11px] text-gray-500">
                        {record.recordCount} records
                      </span>
                      <span className="text-gray-300">·</span>
                      <span className="text-[11px] font-medium text-gray-600">
                        {formatCurrency(record.totalAmount)}
                      </span>
                      <span className="text-gray-300">·</span>
                      <span className="text-[11px] text-gray-400">
                        {DEST_LABEL[record.destination] ?? 'Exported'}
                      </span>
                      {record.destinationDetail && (
                        <>
                          <span className="text-gray-300">→</span>
                          <span className="text-[11px] text-gray-400 truncate max-w-[80px]">
                            {record.destinationDetail}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-400 shrink-0">
                    {formatRelative(record.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main ExportHub component
// ─────────────────────────────────────────────────────────────────────────────

export default function ExportHub(props: ExportHubValues) {
  const { isOpen, close, activeTab, setActiveTab } = props;

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, close]);

  // Lock body scroll while open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @keyframes hub-backdrop-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes hub-drawer-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .hub-backdrop { animation: hub-backdrop-in 0.2s ease; }
        .hub-drawer { animation: hub-drawer-in 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>

      {/* Backdrop */}
      <div
        className="hub-backdrop fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
        onClick={close}
      />

      {/* Drawer */}
      <div
        className="hub-drawer fixed inset-y-0 right-0 w-[440px] bg-white shadow-2xl z-50 flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label="Export Hub"
      >
        {/* ── Drawer Header ── */}
        <div className="shrink-0 bg-gradient-to-br from-indigo-600 to-indigo-700 px-5 pt-5 pb-4">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                <Globe className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white leading-tight">Export Hub</h2>
                <p className="text-indigo-200 text-xs">Your data, everywhere</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] text-indigo-100 font-medium">Live</span>
              </div>
              <button
                onClick={close}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          {/* Stats strip */}
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/10">
            <div>
              <p className="text-[10px] text-indigo-300 uppercase tracking-wider">Records</p>
              <p className="text-sm font-bold text-white">{props.allExpenses.length}</p>
            </div>
            <div className="w-px h-6 bg-white/10" />
            <div>
              <p className="text-[10px] text-indigo-300 uppercase tracking-wider">Connected</p>
              <p className="text-sm font-bold text-white">{props.connectedCount} services</p>
            </div>
            <div className="w-px h-6 bg-white/10" />
            <div>
              <p className="text-[10px] text-indigo-300 uppercase tracking-wider">Exports</p>
              <p className="text-sm font-bold text-white">{props.history.length}</p>
            </div>
          </div>
        </div>

        {/* ── Tab Nav ── */}
        <div className="shrink-0 flex border-b border-gray-100 bg-white">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={clsx(
                'flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-semibold uppercase tracking-wide transition-colors relative',
                activeTab === id ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
              {activeTab === id && (
                <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-indigo-500 rounded-full" />
              )}
              {id === 'history' && props.history.length > 0 && (
                <span className="absolute top-2 right-3 w-4 h-4 rounded-full bg-indigo-100 text-indigo-600 text-[9px] font-bold flex items-center justify-center">
                  {props.history.length > 9 ? '9+' : props.history.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Tab Content ── */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'templates' && <TemplatesSection {...props} />}
          {activeTab === 'integrations' && <IntegrationsSection {...props} />}
          {activeTab === 'schedule' && <ScheduleSection {...props} />}
          {activeTab === 'history' && <HistorySection {...props} />}
        </div>

        {/* ── Footer ── */}
        <div className="shrink-0 border-t border-gray-100 px-5 py-3 bg-gray-50 flex items-center justify-between">
          <p className="text-[11px] text-gray-400">
            {props.schedule.enabled ? (
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-indigo-400" />
                Auto-exports {props.schedule.frequency}
              </span>
            ) : (
              'No schedule active'
            )}
          </p>
          <button
            onClick={close}
            className="text-xs text-gray-400 hover:text-gray-600 font-medium transition-colors flex items-center gap-1"
          >
            Close <X className="w-3 h-3" />
          </button>
        </div>
      </div>
    </>
  );
}
