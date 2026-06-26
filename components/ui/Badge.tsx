import { ExpenseCategory, CATEGORY_CLASSES } from '@/types/expense';
import { clsx } from 'clsx';

interface BadgeProps {
  category: ExpenseCategory;
  size?: 'sm' | 'md';
}

export default function Badge({ category, size = 'md' }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border font-medium whitespace-nowrap',
        CATEGORY_CLASSES[category],
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      )}
    >
      {category}
    </span>
  );
}
