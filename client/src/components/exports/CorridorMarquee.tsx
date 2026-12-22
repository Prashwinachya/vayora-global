import { CORRIDORS } from '../../lib/exportContent';
import { cn } from '../../lib/utils';

function CorridorRow() {
  return (
    <div className="flex shrink-0 items-center" aria-hidden>
      {CORRIDORS.map((port, index) => (
        <span key={`${port}-${index}`} className="flex shrink-0 items-center">
          <span className="whitespace-nowrap px-6 font-sans text-[11px] font-medium uppercase tracking-[0.3em] text-porcelain-200/70">
            {port}
          </span>
          <svg width="24" height="10" viewBox="0 0 24 10" fill="none" className="shrink-0 text-metal-500">
            <path d="M0 5h19M15 1.5 19 5l-4 3.5" stroke="currentColor" strokeWidth="1" strokeLinecap="square" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/**
 * Fast, seamless live-corridor marquee. The track holds two identical rows and
 * translates by exactly -50%, so the loop never visibly restarts.
 */
export function CorridorMarquee({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative flex overflow-hidden border-y border-porcelain-100/10 bg-obsidian-950 py-3.5',
        className,
      )}
    >
      <p className="sr-only">Live shipping corridors: {CORRIDORS.join(' to ')}.</p>

      <div className="flex w-max animate-marquee [animation-duration:22s] hover:[animation-play-state:paused]">
        <CorridorRow />
        <CorridorRow />
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-obsidian-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-obsidian-950 to-transparent" />
    </div>
  );
}
