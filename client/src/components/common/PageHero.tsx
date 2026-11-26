import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { SmartImage } from './SmartImage';
import { SplitHeading } from './Reveal';

/**
 * Editorial page header used by every inner page. Keeps consistent spacing
 * beneath the fixed navigation and supports an optional photographic backdrop.
 */
export function PageHero({
  kicker,
  title,
  subtitle,
  image,
  align = 'left',
  children,
  className,
  size = 'md',
}: {
  kicker?: string;
  title: string;
  subtitle?: ReactNode;
  image?: string;
  align?: 'left' | 'center';
  children?: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const padding = {
    sm: 'pb-14 pt-[calc(var(--header-height)+56px)] sm:pb-16',
    md: 'pb-16 pt-[calc(var(--header-height)+72px)] sm:pb-24',
    lg: 'pb-20 pt-[calc(var(--header-height)+88px)] sm:pb-32',
  }[size];

  return (
    <section className={cn('relative overflow-hidden bg-navy-950 text-white', padding, className)}>
      {image ? (
        <div aria-hidden className="absolute inset-0">
          <SmartImage
            src={image}
            alt=""
            ratio="aspect-auto"
            wrapperClassName="h-full w-full"
            className="opacity-30"
            priority
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,19,34,0.72)_0%,rgba(10,19,34,0.86)_60%,#0A1322_100%)]" />
        </div>
      ) : (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:radial-gradient(circle_at_18%_20%,rgba(177,138,72,0.18),transparent_55%),radial-gradient(circle_at_85%_10%,rgba(177,138,72,0.12),transparent_50%)]"
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,rgba(177,138,72,0.5),transparent)]"
          />
        </>
      )}

      <div className="shell relative">
        <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
          {kicker ? (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={cn('mb-5 flex items-center gap-3', align === 'center' && 'justify-center')}
            >
              <span className="block h-px w-8 bg-gold-400/70" />
              <span className="kicker text-gold-300">{kicker}</span>
            </motion.div>
          ) : null}

          <h1 className="font-serif text-display-md text-white">
            <SplitHeading text={title} />
          </h1>

          {subtitle ? (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'mt-6 max-w-prose2 text-[15.5px] leading-[1.85] text-white/65',
                align === 'center' && 'mx-auto',
              )}
            >
              {subtitle}
            </motion.p>
          ) : null}

          {children ? <div className="mt-9">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}

export default PageHero;
