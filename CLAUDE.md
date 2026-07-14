# Expense Tracker

Personal expense tracking app. Users log expenses, categorize them, and view spending summaries and insights by month and category.

## Stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS v3
- Recharts (charts), lucide-react (icons), clsx (conditional classes)
- No database — data is persisted client-side in `localStorage` via `hooks/useLocalStorage.ts`. Ask before adding a real persistence layer.
- No test framework yet. Don't write tests until we add one.

## Commands

- Install: `npm install`
- Dev: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Type check: `npx tsc --noEmit`

## Layout

- `app/` — App Router pages. No route handlers exist yet (no `app/api/`).
  - `app/page.tsx` — Dashboard (summary cards, spending chart, category chart, recent expenses)
  - `app/expenses/page.tsx` — Expense list, filtering, CSV export
  - `app/insights/page.tsx` — Monthly Insights (donut chart, top categories, budget streak)
- `components/` — presentational, no data fetching. Grouped by feature: `dashboard/`, `expenses/`, `layout/`, `ui/`.
- `hooks/` — `useExpenses.ts` (CRUD + derived summary, the single source of truth for expense state) and `useLocalStorage.ts` (persistence).
- `types/` — shared TypeScript types. `types/expense.ts` also holds category metadata: `CATEGORY_COLORS`, `CATEGORY_CLASSES`, `CATEGORY_EMOJIS`.
- `utils/` — helpers: `currency.ts` (money formatting), `date.ts` (date formatting/keys), `export.ts` (CSV export), `streak.ts` (budget streak calculation).

## Data model

- `Expense`: `{ id, amount, category, description, date, createdAt, updatedAt }` — see `types/expense.ts`.
- `amount` is a plain `number` (dollars, e.g. `42.50`), not integer cents. Format via `formatCurrency()` in `utils/currency.ts` — never hand-roll currency strings.
- `date` is a `YYYY-MM-DD` calendar-date string (no time, no timezone) — use `toDateKey()` / `getTodayString()` from `utils/date.ts` to produce it. `createdAt`/`updatedAt` are full ISO timestamps.
- `ExpenseCategory` is a fixed union (`CATEGORIES` in `types/expense.ts`): `Food`, `Transportation`, `Entertainment`, `Shopping`, `Bills`, `Other`.

## Rules

- **This app is fully client-rendered today.** All state lives in `localStorage` behind `useExpenses()`/`useLocalStorage()`, so every page and most components are already `'use client'`. If server-side data fetching is introduced later, push new `'use client'` boundaries as far down the tree as possible rather than marking whole pages client — but don't fight the current architecture pretending it's server-first.
- Recharts is client-only. Chart components need `'use client'`.
- Category colors/classes/emojis live in `types/expense.ts` (`CATEGORY_COLORS`, `CATEGORY_CLASSES`, `CATEGORY_EMOJIS`). Don't hardcode per-category classes or colors anywhere else.
- Use `clsx` for conditional classes, not string concatenation or template literals.
- Icons come from `lucide-react`. Don't add inline SVGs or another icon library.
- No `any`. If a type is hard, ask instead of casting.
- Make minimal changes. Don't refactor unrelated code, reformat files, or clean up things I didn't ask about.
- Don't add dependencies without asking first.

## Tailwind

- Utility classes in JSX only. No `@apply`, no CSS files beyond `app/globals.css`.
- Mobile-first: base styles for small screens, then `sm:` / `md:` / `lg:` up.

## Known gaps

- There's no user-set budget anywhere. "Budget Streak" (`utils/streak.ts`) is a heuristic — trailing-30-day average daily spend — not a real budget. If a budget feature is added, this should be revisited.
- `.next/` is currently committed to git (`.gitignore` only excludes `node_modules`). Flagging, not fixing, unless asked.

## Verification

Run `npx tsc --noEmit` and `npm run lint` after every change. Tell me if a command failed or you couldn't run it — don't assume it passed.
