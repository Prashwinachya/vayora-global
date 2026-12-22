import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../lib/hooks';
import { cn } from '../../lib/utils';

/** Vertical parallax layer driven by scroll position. */
export function Parallax({
  children,
  className,
  distance = 70,
  scale = false,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
  scale?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
    layoutEffect: false,
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  const scaleValue = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1, 1.06]);

  if (reduced) return <div ref={ref} className={className}>{children}</div>;

  return (
    <div ref={ref} className={cn('relative', className)}>
      <motion.div style={{ y, scale: scale ? scaleValue : undefined }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

/** Reading-progress bar pinned to the top of the viewport. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const width = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX: width }}
      className="fixed left-0 top-0 z-[70] h-[2px] w-full origin-left bg-[linear-gradient(90deg,#8E6C33,#B18A48,#DCC28F)]"
    />
  );
}

/** Infinite marquee strip. Duplicates its children for a seamless loop. */
export function Marquee({
  items,
  className,
  speed = 42,
  tone = 'navy',
}: {
  items: string[];
  className?: string;
  speed?: number;
  tone?: 'navy' | 'light';
}) {
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const row = [...items, ...items];

  return (
    <div
      className={cn('relative flex overflow-hidden', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <motion.div
        className="flex shrink-0 items-center"
        animate={reduced || paused ? undefined : { x: ['0%', '-50%'] }}
        transition={{ duration: speed, ease: 'linear', repeat: Infinity }}
        style={{ width: 'max-content' }}
      >
        {row.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className={cn(
              'flex shrink-0 items-center gap-8 whitespace-nowrap px-8 font-sans text-[11px] uppercase tracking-[0.3em]',
              tone === 'light' ? 'text-white/45' : 'text-navy-900/40',
            )}
          >
            {item}
            <span className={cn('h-1 w-1 rounded-full', tone === 'light' ? 'bg-gold-300/60' : 'bg-gold-500/70')} />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/** 3D tilt card that follows the pointer. Disabled on touch and reduced motion. */
export function TiltCard({
  children,
  className,
  intensity = 7,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [intensity, -intensity]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-intensity, intensity]), {
    stiffness: 180,
    damping: 20,
  });

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={cn('[transform-style:preserve-3d]', className)}
      style={{ rotateX, rotateY, perspective: 1200 }}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        mouseX.set((event.clientX - rect.left) / rect.width);
        mouseY.set((event.clientY - rect.top) / rect.height);
      }}
      onPointerLeave={() => {
        mouseX.set(0.5);
        mouseY.set(0.5);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Button wrapper that drifts slightly toward the cursor. */
export function Magnetic({
  children,
  className,
  strength = 0.22,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const reduced = usePrefersReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 18 });
  const y = useSpring(0, { stiffness: 220, damping: 18 });

  if (reduced) return <div className={cn('inline-block', className)}>{children}</div>;

  return (
    <motion.div
      className={cn('inline-block', className)}
      style={{ x, y }}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse') return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
        y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Accessible single-open accordion used for process detail and FAQs. */
export function Accordion({
  items,
  className,
  tone = 'navy',
  defaultOpen = 0,
}: {
  items: Array<{ id: string; title: string; content: ReactNode; meta?: string }>;
  className?: string;
  tone?: 'navy' | 'light';
  defaultOpen?: number | null;
}) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const isLight = tone === 'light';

  return (
    <div className={cn('divide-y', isLight ? 'divide-white/12' : 'divide-navy-900/10', className)}>
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="group flex w-full items-center justify-between gap-6 py-5 text-left"
            >
              <span className="flex items-baseline gap-4">
                {item.meta ? (
                  <span
                    className={cn(
                      'font-sans text-[10.5px] tracking-[0.22em]',
                      isLight ? 'text-gold-300/80' : 'text-gold-600',
                    )}
                  >
                    {item.meta}
                  </span>
                ) : null}
                <span
                  className={cn(
                    'font-serif text-[19px] leading-snug transition-colors duration-400 sm:text-[21px]',
                    isLight ? 'text-white group-hover:text-gold-200' : 'text-navy-900 group-hover:text-gold-700',
                  )}
                >
                  {item.title}
                </span>
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 transition-transform duration-500 ease-luxe',
                  isOpen && 'rotate-180',
                  isLight ? 'text-white/50' : 'text-navy-900/40',
                )}
                strokeWidth={1.6}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    className={cn(
                      'pb-6 pr-8 text-[14px] leading-[1.85]',
                      isLight ? 'text-white/65' : 'text-navy-900/62',
                    )}
                  >
                    {item.content}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
