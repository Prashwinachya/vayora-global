import { motion, type Variants } from 'framer-motion';
import { cn } from '../../lib/utils';

export type LogoSize = 'sm' | 'md' | 'lg' | 'xl';
export type LogoTone = 'navy' | 'light' | 'gold';

interface LogoProps {
  /** 'sm' navbar · 'md' footer · 'lg' hero · 'xl' sign-in panel */
  size?: LogoSize;
  /** navy on ivory · light on navy · gold monochrome */
  tone?: LogoTone;
  showWordmark?: boolean;
  className?: string;
  /** Animate the aircraft trail drawing itself on mount. */
  animate?: boolean;
  ariaLabel?: string;
}

const MARK_SIZE: Record<LogoSize, string> = {
  sm: 'h-8 w-[42px]',
  md: 'h-10 w-[53px]',
  lg: 'h-16 w-[85px]',
  xl: 'h-24 w-[128px]',
};

const WORDMARK: Record<LogoSize, { wrap: string; primary: string; secondary: string; gap: string }> = {
  sm: { wrap: 'gap-2.5', primary: 'text-[19px]', secondary: 'text-[8px]', gap: 'pl-2.5' },
  md: { wrap: 'gap-3', primary: 'text-[23px]', secondary: 'text-[9px]', gap: 'pl-3' },
  lg: { wrap: 'gap-4', primary: 'text-[38px]', secondary: 'text-[12px]', gap: 'pl-4' },
  xl: { wrap: 'gap-5', primary: 'text-[54px]', secondary: 'text-[15px]', gap: 'pl-5' },
};

const TONE_COLOR: Record<LogoTone, { v: string; word: string; global: string; divider: string }> = {
  navy: { v: '#101D32', word: '#101D32', global: '#B18A48', divider: 'rgba(16,29,50,0.18)' },
  light: { v: '#FFFFFF', word: '#FFFFFF', global: '#DCC28F', divider: 'rgba(255,255,255,0.24)' },
  gold: { v: '#B18A48', word: '#B18A48', global: '#9A7539', divider: 'rgba(177,138,72,0.35)' },
};

/**
 * The VAYORA GLOBAL logo mark: a navy "V" with a champagne-gold aircraft
 * trail climbing away from its right arm toward a stylised aircraft.
 */
export function LogoMark({
  className,
  tone = 'navy',
  animate = false,
  ariaLabel,
}: {
  className?: string;
  tone?: LogoTone;
  animate?: boolean;
  ariaLabel?: string;
}) {
  const colors = TONE_COLOR[tone];
  const gradientId = `vg-gold-${tone}-${animate ? 'a' : 's'}`;

  const trailVariants = {
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 0.95 },
  } as unknown as Variants;

  const vVariants = {
    initial: { pathLength: 0 },
    animate: { pathLength: 1 },
  } as unknown as Variants;

  return (
    <svg
      viewBox="0 0 96 72"
      className={cn('shrink-0', className)}
      role={ariaLabel ? 'img' : 'presentation'}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="0.05" y1="0.95" x2="1" y2="0.05">
          <stop offset="0%" stopColor="#8E6C33" />
          <stop offset="48%" stopColor="#B18A48" />
          <stop offset="100%" stopColor="#DCC28F" />
        </linearGradient>
      </defs>

      {/* Aircraft trail — a single elegant arc rising from the V's right arm */}
      <motion.path
        d="M52 14 C 58 12.6, 64.5 9.8, 74 6.2"
        stroke={`url(#${gradientId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        variants={animate ? trailVariants : undefined}
        initial={animate ? 'initial' : undefined}
        animate={animate ? 'animate' : undefined}
        transition={{ duration: 1.5, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Waypoint markers along the route */}
      {[
        [60.5, 11.6],
        [67.5, 8.9],
      ].map(([cx, cy], index) => (
        <motion.circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="1.5"
          fill="#B18A48"
          initial={animate ? { opacity: 0, scale: 0 } : undefined}
          animate={animate ? { opacity: 0.55, scale: 1 } : undefined}
          transition={{ duration: 0.5, delay: 1.35 + index * 0.18 }}
        />
      ))}

      {/* Aircraft */}
      <motion.g
        transform="translate(70 0) rotate(-22) scale(0.62)"
        fill={`url(#${gradientId})`}
        initial={animate ? { opacity: 0 } : undefined}
        animate={animate ? { opacity: 1 } : undefined}
        transition={{ duration: 0.7, delay: 1.75 }}
      >
        <path d="M2 12 L22 2 L11 13 Z" />
        <path d="M11 13 L22 2 L14 22 Z" opacity="0.82" />
      </motion.g>

      {/* The V */}
      <motion.path
        d="M14 14 L33 58 L52 14"
        stroke={colors.v}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={animate ? vVariants : undefined}
        initial={animate ? 'initial' : undefined}
        animate={animate ? 'animate' : undefined}
        transition={{ duration: 1.15, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  );
}

/** Full lockup: mark + "VAYORA" serif wordmark with a "GLOBAL" division line. */
export function Logo({
  size = 'md',
  tone = 'navy',
  showWordmark = true,
  className,
  animate = false,
  ariaLabel = 'VAYORA GLOBAL — Beyond Borders. Beyond Business.',
}: LogoProps) {
  const colors = TONE_COLOR[tone];
  const words = WORDMARK[size];

  return (
    <span className={cn('inline-flex items-center', words.wrap, className)} aria-label={ariaLabel}>
      <LogoMark className={MARK_SIZE[size]} tone={tone} animate={animate} />
      {showWordmark ? (
        <span className="flex flex-col justify-center">
          <span
            className={cn('font-serif leading-[1.02] tracking-brand', words.primary)}
            style={{ color: colors.word }}
          >
            VAYORA
          </span>
          <span
            className={cn(
              'flex items-center font-sans font-medium leading-none tracking-kicker',
              words.secondary,
            )}
            style={{ color: colors.global }}
          >
            <span
              aria-hidden
              className="mr-2 block h-px w-4 shrink-0"
              style={{ background: colors.divider }}
            />
            GLOBAL
          </span>
        </span>
      ) : null}
    </span>
  );
}

export default Logo;
