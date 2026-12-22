import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { ACESFilmicToneMapping, PCFSoftShadowMap } from 'three';
import type { TextureLibrary } from '../../lib/procedural';
import { usePrefersReducedMotion } from '../../lib/hooks';
import { ORIGIN_BADGE, PRODUCT_LINES, STAGE_CHAPTERS } from '../../lib/exportContent';
import { cn } from '../../lib/utils';
import { ExportScene } from './ExportScene';

const WHIP: [number, number, number, number] = [0.16, 1, 0.3, 1];
const PANEL = 'border border-gold-500/25 bg-navy-900/70 backdrop-blur-xl';

function WebGLFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-navy-950 px-5">
      <div className="border border-gold-500/25 bg-navy-900/70 px-6 py-5 text-center">
        <p className="font-serif text-[20px] text-ivory-100">Interactive 3D view unavailable</p>
        <p className="mt-2 font-sans text-[12px] text-ivory-300/65">
          The product story and specifications remain available below.
        </p>
      </div>
    </div>
  );
}

export function ExportStage({ textures }: { textures: TextureLibrary }) {
  const manualRef = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [chapter, setChapter] = useState(0);
  const [manualOpen, setManualOpen] = useState<number | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const reduceMotion = usePrefersReducedMotion();
  const activeLine = PRODUCT_LINES[active];
  const stageChapter = STAGE_CHAPTERS[chapter];

  function takeManualControl(value: number) {
    manualRef.current = value;
    setManualOpen(value);
  }

  function selectProduct(index: number) {
    setActive(index);
    manualRef.current = null;
    setManualOpen(null);
  }

  return (
    <section
      id="export-showcase"
      className="relative h-[min(76svh,700px)] min-h-[480px] overflow-hidden bg-navy-950 max-md:h-[min(78svh,720px)] max-md:min-h-[560px]"
      aria-label="Interactive 3D export product stage"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_32%,rgba(177,138,72,0.16),transparent_64%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-navy-950 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-navy-950 to-transparent" />

      <div className="absolute inset-0 touch-none">
        <Canvas
          className="h-full w-full"
          dpr={[1, 2]}
          shadows
          frameloop="always"
          camera={{ position: [0, 0.5, 5.2], fov: 32, near: 0.1, far: 60 }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
          fallback={<WebGLFallback />}
          onCreated={({ gl }) => {
            gl.toneMapping = ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.04;
            gl.shadowMap.type = PCFSoftShadowMap;
            gl.domElement.addEventListener('webglcontextlost', (event) => {
              event.preventDefault();
              setWebglUnavailable(true);
            });
          }}
        >
          <ExportScene
            textures={textures}
            active={active}
            chapter={chapter}
            manualRef={manualRef}
            reduceMotion={reduceMotion}
            resetSignal={resetSignal}
          />
        </Canvas>
      </div>

      {webglUnavailable ? <WebGLFallback /> : null}

      <div className="pointer-events-none absolute inset-0 z-10">
        <div
          className={cn(
            'no-scrollbar pointer-events-auto absolute left-1/2 top-[calc(var(--header-height)+12px)] flex max-w-[94vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full p-1.5',
            PANEL,
          )}
        >
          {PRODUCT_LINES.map((line, index) => {
            const selected = index === active;
            return (
              <button
                key={line.id}
                type="button"
                onClick={() => selectProduct(index)}
                aria-pressed={selected}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-full px-3 py-2 transition-colors duration-300 sm:px-4',
                  selected ? 'bg-gold-500/20 text-ivory-100' : 'text-ivory-300/70 hover:text-ivory-100',
                )}
              >
                <span className={cn('font-sans text-[10px] tracking-[0.16em]', selected ? 'text-gold-300' : 'text-ivory-400/50')}>
                  {line.index}
                </span>
                <span className="whitespace-nowrap font-sans text-[11px] font-medium uppercase tracking-[0.12em] sm:text-[11.5px] sm:tracking-[0.14em]">
                  {line.name}
                </span>
              </button>
            );
          })}
        </div>

        <nav
          className={cn(
            'pointer-events-auto absolute left-1/2 top-[calc(var(--header-height)+64px)] flex -translate-x-1/2 items-center gap-1 rounded-full p-1',
            PANEL,
          )}
          aria-label="Product story chapter"
        >
          {STAGE_CHAPTERS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setChapter(index)}
              aria-current={index === chapter ? 'step' : undefined}
              className={cn(
                'rounded-full px-2.5 py-1.5 font-sans text-[9px] uppercase tracking-[0.12em] transition-colors sm:px-3 sm:text-[10px]',
                index === chapter ? 'bg-gold-500/20 text-gold-200' : 'text-ivory-300/60 hover:text-ivory-100',
              )}
            >
              <span className="sm:hidden">0{index + 1}</span>
              <span className="hidden sm:inline">{item.kicker.replace(/^Chapter 0\d · /, '')}</span>
            </button>
          ))}
        </nav>

        <AnimatePresence>
          {chapter === 0 ? (
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: WHIP }}
              className={cn('absolute left-4 top-[calc(var(--header-height)+118px)] flex items-center gap-2 rounded-full px-3 py-2 sm:left-8 lg:left-14', PANEL)}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
              <span className="font-sans text-[9px] uppercase tracking-[0.2em] text-gold-200 sm:text-[10px] sm:tracking-[0.26em]">
                {ORIGIN_BADGE}
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div
          className={cn(
            'absolute top-[52%] w-[min(76vw,360px)] -translate-y-1/2',
            stageChapter.side === 'left' ? 'left-4 sm:left-8 lg:left-14' : 'right-4 sm:right-8 lg:right-14',
          )}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${active}-${chapter}`}
              initial={{ opacity: 0, x: stageChapter.side === 'left' ? -48 : 48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: stageChapter.side === 'left' ? -24 : 24 }}
              transition={{ duration: 0.4, ease: WHIP }}
              className={cn(stageChapter.side === 'right' && 'text-right')}
            >
              <p className="kicker text-gold-300">{stageChapter.kicker}</p>
              <h2 className={cn('mt-2 font-serif text-[clamp(1.35rem,3.2vw,2.25rem)] leading-[1.06] text-ivory-100', stageChapter.side === 'right' && 'ml-auto')}>
                {stageChapter.title}
              </h2>
              <p className={cn('mt-2 font-sans text-[12px] leading-relaxed text-ivory-300/70 sm:text-[13px]', stageChapter.side === 'right' && 'ml-auto')}>
                {stageChapter.body}
              </p>
              <div className={cn('mt-4 inline-flex items-center gap-3 border-t border-ivory-100/10 pt-2.5', stageChapter.side === 'right' && 'flex-row-reverse')}>
                <span className="font-sans text-[9px] uppercase tracking-[0.18em] text-ivory-400/60">{stageChapter.metric.label}</span>
                <span className="font-sans text-[10.5px] font-medium text-gold-200">{stageChapter.metric.value}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {chapter === 2 ? (
            <motion.ul
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35, ease: WHIP }}
              className="absolute bottom-20 left-4 hidden flex-col gap-1.5 xl:left-14 xl:flex"
            >
              {activeLine.pins.map((pin) => (
                <li key={pin.id} className="flex items-center gap-2.5">
                  <span className="h-px w-5 bg-gold-500/60" />
                  <span className="font-sans text-[9px] uppercase tracking-[0.14em] text-ivory-300/70">{pin.label}</span>
                  <span className="font-sans text-[10px] font-semibold text-ivory-100">{pin.value}</span>
                </li>
              ))}
            </motion.ul>
          ) : null}
        </AnimatePresence>

        <div
          className={cn(
            'no-scrollbar pointer-events-auto absolute bottom-3 left-1/2 flex w-max max-w-[96vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full p-1.5 sm:gap-1.5',
            PANEL,
          )}
        >
          <button
            type="button"
            onClick={() => takeManualControl(1)}
            className={cn(
              'shrink-0 rounded-full px-2.5 py-2 font-sans text-[9px] font-medium uppercase tracking-[0.1em] transition-colors duration-300 sm:px-4 sm:text-[11px] sm:tracking-[0.14em]',
              manualOpen === 1 ? 'bg-gold-500 text-navy-950' : 'text-ivory-200/75 hover:text-ivory-100',
            )}
          >
            Open Product
          </button>
          <button
            type="button"
            onClick={() => takeManualControl(0)}
            className={cn(
              'shrink-0 rounded-full px-2.5 py-2 font-sans text-[9px] font-medium uppercase tracking-[0.1em] transition-colors duration-300 sm:px-4 sm:text-[11px] sm:tracking-[0.14em]',
              manualOpen === 0 ? 'bg-ivory-200 text-navy-950' : 'text-ivory-200/75 hover:text-ivory-100',
            )}
          >
            Close Product
          </button>
          <span className="h-4 w-px shrink-0 bg-ivory-100/10" />
          <button
            type="button"
            onClick={() => setResetSignal((value) => value + 1)}
            className="shrink-0 rounded-full px-2.5 py-2 font-sans text-[9px] font-medium uppercase tracking-[0.1em] text-gold-300 transition-colors duration-300 hover:text-gold-200 sm:px-4 sm:text-[11px] sm:tracking-[0.14em]"
          >
            Reset 360° View
          </button>
        </div>

        <p className="absolute bottom-5 left-5 hidden font-sans text-[10px] uppercase tracking-[0.22em] text-ivory-400/40 xl:block">
          Drag to rotate · {activeLine.tagline}
        </p>
      </div>
    </section>
  );
}
