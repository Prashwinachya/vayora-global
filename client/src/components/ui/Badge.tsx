import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

type Tone = 'navy' | 'gold' | 'ivory' | 'outline' | 'light' | 'success' | 'danger' | 'muted';

const TONES: Record<Tone, string> = {
  navy: 'border-navy-900/15 bg-navy-900/[0.05] text-navy-800',
  gold: 'border-gold-500/35 bg-gold-500/10 text-gold-700',
  ivory: 'border-navy-900/10 bg-ivory-300 text-navy-800',
  outline: 'border-navy-900/20 bg-transparent text-navy-700',
  light: 'border-white/25 bg-white/10 text-white',
  success: 'border-emerald-700/25 bg-emerald-700/[0.08] text-emerald-800',
  danger: 'border-red-700/25 bg-red-700/[0.07] text-red-800',
  muted: 'border-navy-900/10 bg-navy-900/[0.03] text-navy-900/55',
};

export function Badge({
  children,
  tone = 'navy',
  className,
  icon,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em]',
        TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

/** Small dot + label used for enquiry statuses. */
export function StatusBadge({
  label,
  className,
  dotClassName,
}: {
  label: string;
  className?: string;
  dotClassName?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.13em]',
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', dotClassName)} />
      {label}
    </span>
  );
}
