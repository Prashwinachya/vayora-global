import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value: string | Date, options?: Intl.DateTimeFormatOptions) {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
}

export function formatDateTime(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function relativeTime(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const divisions: Array<{ amount: number; unit: Intl.RelativeTimeFormatUnit }> = [
    { amount: 60, unit: 'second' },
    { amount: 60, unit: 'minute' },
    { amount: 24, unit: 'hour' },
    { amount: 7, unit: 'day' },
    { amount: 4.34524, unit: 'week' },
    { amount: 12, unit: 'month' },
    { amount: Number.POSITIVE_INFINITY, unit: 'year' },
  ];

  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  let duration = seconds;
  for (const division of divisions) {
    if (Math.abs(duration) < division.amount) {
      return formatter.format(Math.round(duration), division.unit);
    }
    duration /= division.amount;
  }
  return formatter.format(Math.round(duration), 'year');
}

export function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

/** Digits-only international number, suitable for wa.me links. */
export function whatsappHref(number: string, message?: string) {
  const digits = number.replace(/[^\d]/g, '');
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function telHref(number: string) {
  return `tel:${number.replace(/[^\d+]/g, '')}`;
}

export function mailtoHref(email: string, subject?: string) {
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : '';
  return `mailto:${email}${query}`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function debounce<T extends (...args: never[]) => void>(fn: T, delay = 300) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export const ENQUIRY_STATUS_META: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  NEW: {
    label: 'New',
    className: 'bg-gold-500/12 text-gold-700 border-gold-500/30',
    dot: 'bg-gold-500',
  },
  IN_REVIEW: {
    label: 'In review',
    className: 'bg-navy-900/8 text-navy-700 border-navy-900/20',
    dot: 'bg-navy-400',
  },
  CONTACTED: {
    label: 'Contacted',
    className: 'bg-blue-50 text-[#2f4a7a] border-[#2f4a7a]/25',
    dot: 'bg-[#2f4a7a]',
  },
  QUOTED: {
    label: 'Quoted',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-700/25',
    dot: 'bg-emerald-700',
  },
  CLOSED: {
    label: 'Closed',
    className: 'bg-navy-900/6 text-navy-600 border-navy-900/15',
    dot: 'bg-navy-500',
  },
  SPAM: {
    label: 'Spam',
    className: 'bg-red-50 text-red-800 border-red-800/20',
    dot: 'bg-red-700',
  },
};

export const ENQUIRY_TYPE_LABEL: Record<string, string> = {
  BUYER: 'Buyer enquiry',
  SUPPLIER: 'Supplier partnership',
  SOURCING: 'Sourcing request',
  GENERAL: 'General enquiry',
};
