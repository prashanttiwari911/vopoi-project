import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format, isPast } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format relative time e.g. "3 minutes ago" */
export function timeAgo(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

/** Format absolute date */
export function formatDate(date: string | Date, pattern = 'MMM d, yyyy'): string {
  return format(new Date(date), pattern);
}

/** Check if a poll has expired */
export function isPollExpired(endsAt?: string | null): boolean {
  if (!endsAt) return false;
  return isPast(new Date(endsAt));
}

/** Get percentage from count and total */
export function getPercentage(count: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((count / total) * 100);
}

/** Truncate text */
export function truncate(text: string, length = 60): string {
  if (text.length <= length) return text;
  return `${text.slice(0, length)}...`;
}

/** Copy text to clipboard */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Get share URL for a poll */
export function getPollShareUrl(shareCode: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return `${base}/polls/${shareCode}`;
}

/** Category color map */
export const CATEGORY_COLORS: Record<string, string> = {
  POLITICS:      '#ef4444',
  SPORTS:        '#f97316',
  ENTERTAINMENT: '#eab308',
  TECHNOLOGY:    '#22c55e',
  EDUCATION:     '#06b6d4',
  HEALTH:        '#3b82f6',
  ECONOMY:       '#8b5cf6',
  SOCIAL:        '#ec4899',
  OTHER:         '#6b7280',
};

/** Status color/label map */
export const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT:     { label: 'Draft',     color: 'text-gray-400 bg-gray-400/10' },
  ACTIVE:    { label: 'Live',      color: 'text-green-400 bg-green-400/10' },
  CLOSED:    { label: 'Closed',    color: 'text-red-400 bg-red-400/10' },
  SCHEDULED: { label: 'Scheduled', color: 'text-yellow-400 bg-yellow-400/10' },
  ARCHIVED:  { label: 'Archived',  color: 'text-slate-400 bg-slate-400/10' },
};

/** Debounce utility */
export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
