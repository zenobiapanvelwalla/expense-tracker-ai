import { Expense } from '@/types/expense';

export type TabId = 'templates' | 'integrations' | 'schedule' | 'history';
export type ExportFormat = 'csv' | 'json' | 'pdf';

// ── Templates ─────────────────────────────────────────────────────────────────

export interface ExportTemplate {
  id: string;
  name: string;
  badge: string;
  description: string;
  hint: string;
  format: ExportFormat;
  dateRange: 'all' | 'current-month' | 'current-year';
  accent: string;
  labelColor: string;
  badgeBg: string;
}

export const TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    badge: '🧾',
    description: 'Full-year expenses formatted for tax preparation',
    hint: 'Share directly with your accountant or import into tax software',
    format: 'csv',
    dateRange: 'current-year',
    accent: 'border-emerald-200 bg-emerald-50/70',
    labelColor: 'text-emerald-700',
    badgeBg: 'bg-emerald-100',
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    badge: '📅',
    description: 'Current month breakdown by category as a PDF report',
    hint: 'Great for monthly budget reviews, team check-ins, and presentations',
    format: 'pdf',
    dateRange: 'current-month',
    accent: 'border-blue-200 bg-blue-50/70',
    labelColor: 'text-blue-700',
    badgeBg: 'bg-blue-100',
  },
  {
    id: 'data-pipeline',
    name: 'Data Pipeline',
    badge: '⚙️',
    description: 'Clean JSON payload for custom analysis and dashboards',
    hint: 'Import into Tableau, Power BI, Python scripts, or a data warehouse',
    format: 'json',
    dateRange: 'all',
    accent: 'border-violet-200 bg-violet-50/70',
    labelColor: 'text-violet-700',
    badgeBg: 'bg-violet-100',
  },
  {
    id: 'audit-trail',
    name: 'Expense Audit',
    badge: '🔍',
    description: 'Complete history with all metadata for compliance review',
    hint: 'Internal audits, record-keeping, and regulatory submissions',
    format: 'csv',
    dateRange: 'all',
    accent: 'border-amber-200 bg-amber-50/70',
    labelColor: 'text-amber-700',
    badgeBg: 'bg-amber-100',
  },
];

// ── Integrations ──────────────────────────────────────────────────────────────

export interface CloudIntegration {
  id: string;
  name: string;
  tagline: string;
  inputLabel: string;
  inputPlaceholder: string;
  connectedLabel: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  dotColor: string;
}

export const INTEGRATIONS: CloudIntegration[] = [
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    tagline: 'Sync expenses to a live spreadsheet',
    inputLabel: 'Google account',
    inputPlaceholder: 'you@gmail.com',
    connectedLabel: 'Syncing to',
    accentBg: 'bg-green-50',
    accentBorder: 'border-green-200',
    accentText: 'text-green-700',
    dotColor: 'bg-green-500',
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    tagline: 'Back up exports to your Dropbox',
    inputLabel: 'Dropbox folder',
    inputPlaceholder: '/Expenses/2026',
    connectedLabel: 'Saving to',
    accentBg: 'bg-blue-50',
    accentBorder: 'border-blue-200',
    accentText: 'text-blue-700',
    dotColor: 'bg-blue-500',
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    tagline: 'Store exports in Microsoft OneDrive',
    inputLabel: 'OneDrive folder',
    inputPlaceholder: 'Expenses',
    connectedLabel: 'Storing in',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    accentText: 'text-sky-700',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'slack',
    name: 'Slack',
    tagline: 'Post expense reports to a channel',
    inputLabel: 'Slack channel',
    inputPlaceholder: '#finance-reports',
    connectedLabel: 'Posting to',
    accentBg: 'bg-purple-50',
    accentBorder: 'border-purple-200',
    accentText: 'text-purple-700',
    dotColor: 'bg-purple-500',
  },
];

// ── Date range filter ─────────────────────────────────────────────────────────

export function filterByDateRange(
  expenses: Expense[],
  range: ExportTemplate['dateRange']
): Expense[] {
  const now = new Date();
  return expenses
    .filter((e) => {
      const d = new Date(e.date + 'T00:00:00');
      if (range === 'current-month')
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      if (range === 'current-year')
        return d.getFullYear() === now.getFullYear();
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

// ── Export engines ────────────────────────────────────────────────────────────

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadCSV(expenses: Expense[], filename: string) {
  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), filename);
}

export function downloadJSON(expenses: Expense[], filename: string) {
  const data = expenses.map(({ date, category, amount, description }) => ({
    date,
    category,
    amount,
    description,
  }));
  triggerDownload(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    filename
  );
}

export function downloadPDF(expenses: Expense[], title: string) {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const rows = expenses
    .map(
      (e, i) => `<tr style="background:${i % 2 === 0 ? '#fff' : '#f9fafb'}">
      <td style="padding:9px 12px;border-bottom:1px solid #e5e7eb;font-size:13px">${e.date}</td>
      <td style="padding:9px 12px;border-bottom:1px solid #e5e7eb;font-size:13px">${e.category}</td>
      <td style="padding:9px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;text-align:right;font-weight:600">$${e.amount.toFixed(2)}</td>
      <td style="padding:9px 12px;border-bottom:1px solid #e5e7eb;font-size:13px">${e.description}</td></tr>`
    )
    .join('');
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>${title}</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:48px;color:#111}
h1{font-size:24px;font-weight:700;color:#4f46e5;margin-bottom:4px}.sub{font-size:13px;color:#6b7280;margin-bottom:28px}
table{width:100%;border-collapse:collapse}thead tr{background:#4f46e5}
th{color:#fff;padding:10px 12px;text-align:left;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em}
th:nth-child(3){text-align:right}.total{text-align:right;margin-top:12px;font-weight:700;font-size:14px}
@media print{body{padding:20px}}</style></head>
<body><h1>${title}</h1>
<p class="sub">Generated ${date} · ${expenses.length} records · Total $${total.toFixed(2)}</p>
<table><thead><tr><th>Date</th><th>Category</th><th style="text-align:right">Amount</th><th>Description</th></tr></thead>
<tbody>${rows}</tbody></table>
<p class="total">Total: $${total.toFixed(2)}</p></body></html>`;
  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) { alert('Allow popups to export as PDF.'); return; }
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}

// ── Export history ────────────────────────────────────────────────────────────

export interface ExportRecord {
  id: string;
  timestamp: string;
  templateName: string;
  format: ExportFormat;
  recordCount: number;
  totalAmount: number;
  destination: 'download' | 'email' | 'cloud';
  destinationDetail?: string;
}

export function makeRecord(
  templateName: string,
  format: ExportFormat,
  expenses: Expense[],
  destination: ExportRecord['destination'],
  destinationDetail?: string
): ExportRecord {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    timestamp: new Date().toISOString(),
    templateName,
    format,
    recordCount: expenses.length,
    totalAmount: expenses.reduce((s, e) => s + e.amount, 0),
    destination,
    destinationDetail,
  };
}

// ── Schedule helpers ──────────────────────────────────────────────────────────

export interface ExportSchedule {
  enabled: boolean;
  frequency: 'weekly' | 'monthly';
  format: ExportFormat;
  email: string;
  dayOfWeek: number;   // 0 = Sun … 6 = Sat
  dayOfMonth: number;  // 1 – 28
  time: string;        // "HH:MM"
}

export const DEFAULT_SCHEDULE: ExportSchedule = {
  enabled: false,
  frequency: 'weekly',
  format: 'csv',
  email: '',
  dayOfWeek: 1,
  dayOfMonth: 1,
  time: '09:00',
};

export function nextScheduledDate(schedule: ExportSchedule): Date | null {
  if (!schedule.enabled) return null;
  const now = new Date();
  const [h, m] = schedule.time.split(':').map(Number);
  const candidate = new Date(now);

  if (schedule.frequency === 'weekly') {
    const daysUntil = (schedule.dayOfWeek - now.getDay() + 7) % 7 || 7;
    candidate.setDate(now.getDate() + daysUntil);
  } else {
    candidate.setDate(schedule.dayOfMonth);
    if (candidate <= now) candidate.setMonth(candidate.getMonth() + 1);
  }
  candidate.setHours(h, m, 0, 0);
  return candidate;
}

// ── QR code SVG ──────────────────────────────────────────────────────────────

export function buildQRSVG(seed: string): string {
  const N = 21;
  const grid: boolean[][] = Array.from({ length: N }, () => Array(N).fill(false));

  const finder = (r: number, c: number) => {
    for (let dr = 0; dr < 7; dr++)
      for (let dc = 0; dc < 7; dc++)
        grid[r + dr][c + dc] =
          dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
  };
  finder(0, 0);
  finder(0, 14);
  finder(14, 0);

  for (let i = 8; i <= 12; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  let h = 0;
  for (const ch of seed) h = (Math.imul(h, 31) + ch.charCodeAt(0)) | 0;
  for (let r = 9; r < N; r++) {
    for (let c = 9; c < N; c++) {
      if (!grid[r][c]) {
        h = (Math.imul(h, 1103515245) + 12345) | 0;
        grid[r][c] = ((h >>> 16) & 1) === 1;
      }
    }
  }

  const PX = 6;
  const QZ = 14;
  const total = N * PX + QZ * 2;
  const rects = grid
    .flatMap((row, r) =>
      row.map((on, c) =>
        on ? `<rect x="${QZ + c * PX}" y="${QZ + r * PX}" width="${PX}" height="${PX}"/>` : ''
      )
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="${total}" viewBox="0 0 ${total} ${total}">
<rect width="${total}" height="${total}" fill="white" rx="6"/>
<g fill="#111827">${rects}</g>
</svg>`;
}
