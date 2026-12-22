import { AnimatePresence, motion } from 'framer-motion';
import { TEXTURE_STEPS } from '../../lib/procedural';
import { cn } from '../../lib/utils';

const WHIP: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface PreloaderProps {
  /** 0–1 completion of the procedural texture bake. */
  progress: number;
  visible: boolean;
  /** Fills the parent block instead of covering the viewport. */
  contained?: boolean;
}

/**
 * Percentage preloader. The readout tracks the real progress of
 * `buildTextureLibrary`, so the counter is never decorative — it names the
 * surface currently being painted into the offscreen canvas.
 */
export function Preloader({ progress, visible, contained = false }: PreloaderProps) {
  const percent = Math.round(progress * 100);
  const stepIndex = Math.min(TEXTURE_STEPS.length - 1, Math.floor(progress * TEXTURE_STEPS.length));

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="export-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: WHIP }}
          className={cn(
            'flex items-center justify-center bg-navy-950',
            contained ? 'absolute inset-0' : 'fixed inset-0 z-[95]',
          )}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(177,138,72,0.2),transparent_62%)]" />

          <div className="relative w-[min(86vw,420px)]">
            <p className="font-sans text-[10px] uppercase tracking-[0.5em] text-gold-300">Vayora Global</p>
            <h2 className="mt-4 font-serif text-[clamp(1.5rem,4.2vw,2.35rem)] leading-[1.05] text-ivory-100">
              Preparing the 3D export stage
            </h2>

            <div className="mt-8 flex items-baseline justify-between gap-4">
              <span className="font-sans text-[10px] uppercase tracking-[0.24em] text-ivory-400/60">
                {TEXTURE_STEPS[stepIndex]}
              </span>
              <span className="font-serif text-[36px] leading-none tabular-nums text-gold-300">{percent}%</span>
            </div>

            <div className="mt-3 h-px w-full overflow-hidden bg-ivory-100/10">
              <motion.span
                className="block h-full bg-[linear-gradient(90deg,#7C5D2E,#B18A48,#E9D9B8)]"
                style={{ transformOrigin: 'left center' }}
                animate={{ scaleX: progress }}
                transition={{ duration: 0.35, ease: WHIP }}
              />
            </div>

            <p className="mt-6 font-sans text-[11px] leading-relaxed text-ivory-400/50">
              Painting procedural PBR maps at runtime — no image files, no HDRI downloads, nothing that can ever
              fail to load.
            </p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
