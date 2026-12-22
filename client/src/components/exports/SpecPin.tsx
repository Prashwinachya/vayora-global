import { useState } from 'react';
import { Html } from '@react-three/drei';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import type { SpecPin as SpecPinData } from '../../lib/exportContent';

interface SpecPinProps {
  pin: SpecPinData;
  index: number;
  visible: boolean;
}

/**
 * A 3D-anchored quality pin. It stays invisible until chapter 03, then pops in
 * with a staggered whip and can be tapped to expand the measured detail.
 */
export function SpecPin({ pin, index, visible }: SpecPinProps) {
  const [open, setOpen] = useState(false);

  return (
    <Html position={pin.position} center distanceFactor={9} zIndexRange={[40, 0]} style={{ pointerEvents: 'none' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.7, y: 14 }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: visible ? 1 : 0.7,
          y: visible ? 0 : 14,
        }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: visible ? index * 0.09 : 0 }}
        className={cn('flex flex-col gap-1.5', !visible && 'pointer-events-none')}
      >
        <div className="flex items-start gap-2">
          <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
            <span className="absolute inset-0 animate-pulse-ring rounded-full border border-gold-400/70" />
            <span className="h-2 w-2 rounded-full bg-gold-500 shadow-[0_0_14px_rgba(177,138,72,0.95)]" />
          </span>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            className="pointer-events-auto flex flex-col rounded-[3px] border border-gold-500/30 bg-navy-900/[0.85] px-2.5 py-1.5 text-left backdrop-blur-md transition-colors duration-300 hover:border-gold-500/70"
          >
            <span className="font-sans text-[9px] uppercase tracking-[0.18em] text-gold-300/80">{pin.label}</span>
            <span className="font-sans text-[12px] font-semibold text-ivory-100">{pin.value}</span>
          </button>
        </div>

        {open && visible ? (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto max-w-[232px] rounded-[3px] border border-ivory-100/10 bg-navy-950/90 px-2.5 py-2 font-sans text-[10.5px] leading-relaxed text-ivory-300/80"
          >
            {pin.detail}
          </motion.p>
        ) : null}
      </motion.div>
    </Html>
  );
}
