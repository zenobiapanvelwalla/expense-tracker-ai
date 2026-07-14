import { Expense } from '@/types/expense';
import { toDateKey } from './date';

const TRAILING_WINDOW_DAYS = 30;
const MAX_LOOKBACK_DAYS = 365;

export interface BudgetStreak {
  streak: number;
  dailyBudget: number;
}

/**
 * A "budget streak" is the number of consecutive days, counting back from
 * today, where a day's spending stayed at or under a daily budget. The
 * budget itself is derived from the trailing 30-day average spend, since
 * the app has no explicit user-set budget.
 */
export function calculateBudgetStreak(
  expenses: Expense[],
  today: Date = new Date()
): BudgetStreak {
  if (expenses.length === 0) {
    return { streak: 0, dailyBudget: 0 };
  }

  const dailyTotals = new Map<string, number>();
  for (const expense of expenses) {
    dailyTotals.set(expense.date, (dailyTotals.get(expense.date) ?? 0) + expense.amount);
  }

  let windowSum = 0;
  for (let i = 0; i < TRAILING_WINDOW_DAYS; i++) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    windowSum += dailyTotals.get(toDateKey(day)) ?? 0;
  }
  const dailyBudget = windowSum / TRAILING_WINDOW_DAYS;

  if (dailyBudget === 0) {
    return { streak: 0, dailyBudget: 0 };
  }

  let streak = 0;
  for (let i = 0; i < MAX_LOOKBACK_DAYS; i++) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    const spend = dailyTotals.get(toDateKey(day)) ?? 0;
    if (spend > dailyBudget) break;
    streak++;
  }

  return { streak, dailyBudget };
}
