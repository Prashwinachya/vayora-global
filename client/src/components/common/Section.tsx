import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Reveal } from './Reveal';

type Tone = 'ivory' | 'white' | 'navy' | 'navy-deep' | 'transparent';

const TONES: Record<Tone, string> = {
  ivory: 'bg-ivory-200 text-navy-900',
  white: 'bg-white text-navy-900',
  navy: 'bg-navy-900 text-white',
  'navy-deep': 'bg-navy-950 text-white',
  transparent: 'bg-transparent text-navy-900',
};

export function Section({
  children,
  tone = 'ivory',
  className,
  id,
  size = 'md',
  as: Tag = 'section',
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  id?: string;
  size?: 'sm' | 'md' | 'lg' | 'none';
  as?: 'section' | 'div' | 'footer' | 'article';
}) {
  const spacing = {
    none: '',
    sm: 'py-14 sm:py-16',
    md: 'py-20 sm:py-28',
    lg: 'py-24 sm:py-36',
  }[size];

  return (
    <Tag id={id} className={cn('relative', TONES[tone], spacing, className)}>
      {children}
    </Tag>
  );
}

export function SectionHeading({
  kicker,
  title,
  subtitle,
  align = 'left',
  tone = 'navy',
  className,
  titleClassName,
  children,
}: {
  kicker?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: 'left' | 'center' | 'between';
  tone?: 'navy' | 'light';
  className?: string;
  titleClassName?: string;
  children?: ReactNode;
}) {
  const isLight = tone === 'light';

  return (
    <div
      className={cn(
        align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl',
        align === 'between' && 'flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:max-w-none',
        className,
      )}
    >
      <div className={cn(align === 'between' && 'max-w-2xl')}>
        {kicker ? (
          <Reveal>
            <div
              className={cn(
                'mb-5 flex items-center gap-3',
                align === 'center' && 'justify-center',
              )}
            >
              <span className={cn('block h-px w-8', isLight ? 'bg-gold-400/70' : 'bg-gold-500')} />
              <span className={cn('kicker', isLight ? 'text-gold-300' : 'text-gold-600')}>{kicker}</span>
            </div>
          </Reveal>
        ) : null}

        <Reveal delay={0.06}>
          <h2
            className={cn(
              'font-serif text-display-sm sm:text-display-md',
              isLight ? 'text-white' : 'text-navy-900',
              titleClassName,
            )}
          >
            {title}
          </h2>
        </Reveal>
      </div>

      {subtitle ? (
        <Reveal delay={0.14}>
          <div
            className={cn(
              'mt-6 max-w-prose2 text-[15px] leading-[1.85]',
              isLight ? 'text-white/70' : 'text-navy-900/65',
              align === 'between' && 'mt-0 lg:mt-0',
            )}
          >
            {subtitle}
          </div>
        </Reveal>
      ) : null}

      {children}
    </div>
  );
}

/** Thin gold divider used to separate editorial blocks. */
export function GoldRule({ className, tone = 'navy' }: { className?: string; tone?: 'navy' | 'light' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'block h-px w-full',
        tone === 'light' ? 'bg-white/12' : 'bg-navy-900/10',
        className,
      )}
    />
  );
}
