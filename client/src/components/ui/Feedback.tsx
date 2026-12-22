import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-gold-500', className)} aria-hidden />;
}

export function LoadingBlock({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-20', className)}>
      <Spinner />
      <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-navy-900/45">{label}</p>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-navy-900/[0.06]',
        'after:absolute after:inset-0 after:animate-shimmer after:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.6),transparent)] after:bg-[length:200%_100%]',
        className,
      )}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="border border-navy-900/10 bg-white">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="space-y-3 p-6">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  message?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center border border-dashed border-navy-900/18 bg-white/60 px-6 py-16 text-center',
        className,
      )}
    >
      {icon ? (
        <span className="mb-4 flex h-12 w-12 items-center justify-center border border-navy-900/12 bg-ivory-200 text-navy-900/45">
          {icon}
        </span>
      ) : null}
      <h3 className="font-serif text-[21px] leading-snug text-navy-900">{title}</h3>
      {message ? <p className="mt-2 max-w-md text-[13px] leading-relaxed text-navy-900/55">{message}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  className,
}: {
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <EmptyState
      title="We could not load this"
      message={message}
      className={className}
      action={
        onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-[2px] border border-navy-900/25 px-5 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] transition hover:border-navy-900 hover:bg-navy-900 hover:text-white"
          >
            Try again
          </button>
        ) : null
      }
    />
  );
}

export function Pagination({
  page,
  pages,
  onChange,
  className,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  if (pages <= 1) return null;

  const windowSize = 2;
  const numbers: number[] = [];
  for (let index = 1; index <= pages; index += 1) {
    if (index === 1 || index === pages || Math.abs(index - page) <= windowSize) numbers.push(index);
  }

  const rendered: Array<number | 'gap'> = [];
  numbers.forEach((value, index) => {
    if (index > 0 && value - (numbers[index - 1] as number) > 1) rendered.push('gap');
    rendered.push(value);
  });

  return (
    <nav className={cn('flex flex-wrap items-center justify-center gap-2', className)} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="flex h-9 items-center gap-1.5 rounded-[2px] border border-navy-900/18 px-3 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-navy-900 transition hover:border-navy-900/50 disabled:opacity-35"
      >
        ← Prev
      </button>

      {rendered.map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} className="px-1 text-navy-900/35">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={cn(
              'h-9 min-w-9 rounded-[2px] border px-2.5 font-sans text-[12px] transition',
              item === page
                ? 'border-navy-900 bg-navy-900 text-white'
                : 'border-navy-900/18 text-navy-900 hover:border-navy-900/50',
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onChange(Math.min(pages, page + 1))}
        disabled={page === pages}
        className="flex h-9 items-center gap-1.5 rounded-[2px] border border-navy-900/18 px-3 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-navy-900 transition hover:border-navy-900/50 disabled:opacity-35"
      >
        Next →
      </button>
    </nav>
  );
}
