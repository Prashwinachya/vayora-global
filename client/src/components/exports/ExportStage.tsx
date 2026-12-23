import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ACESFilmicToneMapping, PCFShadowMap } from 'three';
import type { TextureLibrary } from '../../lib/procedural';
import { usePrefersReducedMotion } from '../../lib/hooks';
import { ORIGIN_BADGE, PRODUCT_LINES, STAGE_CHAPTERS } from '../../lib/exportContent';
import { cn } from '../../lib/utils';
import { ExportScene, type StageViewMode } from './ExportScene';

function ProductFallback({ name, summary }: { name: string; summary: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_42%,rgba(177,138,72,0.16),transparent_58%)] p-5">
      <div className="w-full max-w-[340px] border border-gold-500/30 bg-navy-950/85 p-6 text-center">
        <div aria-hidden className="mx-auto mb-5 grid h-20 w-24 place-items-center border border-gold-500/45">
          <div className="h-12 w-14 border border-gold-300/70 bg-gold-500/10 shadow-[inset_0_0_22px_rgba(177,138,72,0.16)]" />
        </div>
        <p className="font-sans text-[9px] uppercase tracking-[0.22em] text-gold-300">Product preview</p>
        <h3 className="mt-2 font-serif text-[22px] leading-tight text-ivory-100">{name}</h3>
        <p className="mt-3 text-left font-sans text-[12px] leading-relaxed text-ivory-300/70">{summary}</p>
      </div>
    </div>
  );
}

export function ExportStage({ textures }: { textures: TextureLibrary }) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const manualRef = useRef<number | null>(null);
  const contextCleanupRef = useRef<(() => void) | null>(null);
  const transitionTimer = useRef<number | undefined>(undefined);
  const [frameSize, setFrameSize] = useState({ width: 0, height: 0 });
  const [isVisible, setIsVisible] = useState(true);
  const [active, setActive] = useState(0);
  const [chapter, setChapter] = useState(0);
  const [manualOpen, setManualOpen] = useState<number | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [viewMode, setViewMode] = useState<StageViewMode>('outside');
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const reduceMotion = usePrefersReducedMotion();
  const activeLine = PRODUCT_LINES[active];
  const stageChapter = STAGE_CHAPTERS[chapter];
  const frameAspect = frameSize.height > 0 ? frameSize.width / frameSize.height : 4 / 3;
  const dpr = Math.min(
    typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1,
    frameSize.width > 0 && frameSize.width < 640 ? 1.5 : 2,
  );
  const transitioning = viewMode === 'entering' || viewMode === 'exiting';
  const inside = viewMode === 'inside' || viewMode === 'entering';

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;

    const updateSize = (width: number, height: number) => {
      setFrameSize((current) =>
        current.width === width && current.height === height ? current : { width, height },
      );
    };

    const initial = node.getBoundingClientRect();
    updateSize(Math.round(initial.width), Math.round(initial.height));

    const observer = new ResizeObserver(([entry]) => {
      updateSize(Math.round(entry.contentRect.width), Math.round(entry.contentRect.height));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: '240px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(transitionTimer.current);
      contextCleanupRef.current?.();
    },
    [],
  );

  useEffect(() => {
    if (!inside) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      window.clearTimeout(transitionTimer.current);
      setViewMode('exiting');
      transitionTimer.current = window.setTimeout(
        () => setViewMode('outside'),
        reduceMotion ? 1 : 850,
      );
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inside, reduceMotion]);

  function selectProduct(index: number) {
    setActive(index);
    manualRef.current = null;
    setManualOpen(null);
  }

  function toggleBox() {
    if (transitioning) return;

    window.clearTimeout(transitionTimer.current);
    if (viewMode === 'outside') {
      setViewMode('entering');
      transitionTimer.current = window.setTimeout(
        () => setViewMode('inside'),
        reduceMotion ? 1 : 950,
      );
    } else {
      setViewMode('exiting');
      transitionTimer.current = window.setTimeout(
        () => setViewMode('outside'),
        reduceMotion ? 1 : 850,
      );
    }
  }

  function takeManualControl(value: number) {
    manualRef.current = value;
    setManualOpen(value);
  }

  return (
    <section
      ref={sectionRef}
      id="export-showcase"
      className="relative overflow-hidden bg-navy-950 text-white"
      aria-label="Interactive 3D export product stage"
      data-stage-mode={viewMode}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_32%,rgba(177,138,72,0.13),transparent_58%)]" />

      <div className="shell relative grid min-w-0 items-center gap-8 py-10 sm:gap-10 sm:py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_auto] lg:gap-x-12 lg:gap-y-5 lg:py-16">
        <div data-stage-panel className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div className="flex items-center gap-3">
            <span className="block h-px w-8 bg-gold-400/70" />
            <span className="kicker text-gold-300">Export showcase</span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {PRODUCT_LINES.map((line, index) => (
              <button
                key={line.id}
                type="button"
                onClick={() => selectProduct(index)}
                aria-pressed={index === active}
                className={cn(
                  'min-w-0 flex-1 basis-[135px] border px-3 py-2.5 text-left transition-colors duration-300 sm:basis-0',
                  index === active
                    ? 'border-gold-500/60 bg-gold-500/10 text-ivory-100'
                    : 'border-white/10 bg-white/[0.03] text-ivory-300/65 hover:border-white/25 hover:text-ivory-100',
                )}
              >
                <span className="block font-sans text-[9px] tracking-[0.18em] text-gold-300/80">
                  {line.index}
                </span>
                <span className="mt-1 block break-words font-sans text-[10px] font-medium uppercase leading-snug tracking-[0.08em] sm:text-[10.5px]">
                  {line.name}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => selectProduct((active + PRODUCT_LINES.length - 1) % PRODUCT_LINES.length)}
              className="font-sans text-[9px] uppercase tracking-[0.14em] text-ivory-300/60 transition-colors hover:text-gold-200"
            >
              Previous product
            </button>
            <span className="font-sans text-[9px] tabular-nums text-ivory-400/50">
              {active + 1} / {PRODUCT_LINES.length}
            </span>
            <button
              type="button"
              onClick={() => selectProduct((active + 1) % PRODUCT_LINES.length)}
              className="font-sans text-[9px] uppercase tracking-[0.14em] text-ivory-300/60 transition-colors hover:text-gold-200"
            >
              Next product
            </button>
          </div>

          <nav className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Product story chapter">
            {STAGE_CHAPTERS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setChapter(index)}
                aria-current={index === chapter ? 'step' : undefined}
                className={cn(
                  'min-w-0 border px-2.5 py-2 text-left font-sans text-[9px] uppercase leading-tight tracking-[0.1em] transition-colors',
                  index === chapter
                    ? 'border-gold-500/50 bg-gold-500/10 text-gold-200'
                    : 'border-white/10 text-ivory-300/55 hover:border-white/25 hover:text-ivory-100',
                )}
              >
                <span className="mr-1.5 text-gold-300/75">0{index + 1}</span>
                <span className="break-words">{item.kicker.replace(/^Chapter 0\d · /, '')}</span>
              </button>
            ))}
          </nav>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${active}-${chapter}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: reduceMotion ? 0.01 : 0.28, ease: [0.2, 0.8, 0.2, 1] }}
              className="mt-6 min-w-0"
            >
              {chapter === 0 ? (
                <p className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full border border-gold-500/25 px-3 py-1.5 font-sans text-[9px] uppercase tracking-[0.16em] text-gold-200">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                  <span className="break-words">{ORIGIN_BADGE}</span>
                </p>
              ) : null}
              <p className="kicker text-gold-300">{stageChapter.kicker}</p>
              <h2 className="mt-2 break-words font-serif text-[clamp(1.45rem,3vw,2.1rem)] leading-[1.08] text-ivory-100">
                {stageChapter.title}
              </h2>
              <p className="mt-3 max-w-prose2 font-sans text-[13px] leading-relaxed text-ivory-300/70 sm:text-[14px]">
                {stageChapter.body}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-2.5">
                <span className="font-sans text-[9px] uppercase tracking-[0.16em] text-ivory-400/60">
                  {stageChapter.metric.label}
                </span>
                <span className="break-words font-sans text-[10.5px] font-medium text-gold-200">
                  {stageChapter.metric.value}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>

        </div>

        <div
          ref={frameRef}
          data-stage-canvas
          className="relative mx-auto aspect-[4/3] min-h-[240px] w-full max-w-[760px] overflow-hidden border border-white/10 bg-[#0A1322] sm:max-h-[440px] sm:min-h-[300px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-0"
          style={{ touchAction: 'pan-y' }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(177,138,72,0.12),transparent_60%)]" />
          <Canvas
            className={cn(
              'absolute inset-0 h-full w-full transition-opacity duration-200',
              webglUnavailable && 'pointer-events-none opacity-0',
            )}
            dpr={dpr}
            shadows
            frameloop={isVisible ? 'always' : 'never'}
            camera={{ position: [0, 0.5, 5.2], fov: 36, near: 0.1, far: 60 }}
            gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
            fallback={<ProductFallback name={activeLine.name} summary={activeLine.summary} />}
            onCreated={({ gl }) => {
              gl.toneMapping = ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.04;
              gl.shadowMap.type = PCFShadowMap;
              const canvas = gl.domElement;
              const handleContextLost = (event: Event) => {
                event.preventDefault();
                setWebglUnavailable(true);
              };
              const handleContextRestored = () => setWebglUnavailable(false);
              canvas.addEventListener('webglcontextlost', handleContextLost);
              canvas.addEventListener('webglcontextrestored', handleContextRestored);
              contextCleanupRef.current = () => {
                canvas.removeEventListener('webglcontextlost', handleContextLost);
                canvas.removeEventListener('webglcontextrestored', handleContextRestored);
              };
            }}
          >
            <ExportScene
              textures={textures}
              active={active}
              chapter={chapter}
              manualRef={manualRef}
              reduceMotion={reduceMotion}
              resetSignal={resetSignal}
              viewMode={viewMode}
              onToggleView={toggleBox}
              onSelectProduct={selectProduct}
              frameAspect={frameAspect}
              shadowResolution={frameSize.width > 0 && frameSize.width < 640 ? 512 : 1024}
              lowPower={frameSize.width > 0 && frameSize.width < 640}
            />
          </Canvas>
          {webglUnavailable ? (
            <div className="absolute inset-0 z-10">
              <ProductFallback name={activeLine.name} summary={activeLine.summary} />
            </div>
          ) : null}
          {webglUnavailable ? (
            <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-gold-500/25 bg-navy-950/80 px-3 py-1.5 font-sans text-[9px] uppercase tracking-[0.16em] text-gold-200">
              Interactive 3D view unavailable
            </div>
          ) : null}
        </div>

        <div data-stage-overview className="min-w-0 border-t border-white/10 pt-4 lg:col-start-1 lg:row-start-2">
          <button
            type="button"
            aria-expanded={detailsExpanded}
            onClick={() => setDetailsExpanded((expanded) => !expanded)}
            className="flex w-full items-center justify-between gap-3 text-left lg:hidden"
          >
            <span className="font-serif text-[19px] text-ivory-100">Product overview · {activeLine.name}</span>
            <span aria-hidden className="shrink-0 text-gold-300">{detailsExpanded ? '−' : '+'}</span>
          </button>
          <div className={cn('mt-3 min-w-0', detailsExpanded ? 'block' : 'hidden', 'lg:block')}>
            <h3 className="hidden font-serif text-[19px] text-ivory-100 lg:block">{activeLine.name}</h3>
            <p className="max-w-prose2 text-[12px] leading-relaxed text-ivory-300/65">
              {activeLine.summary}
            </p>
            <dl className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="font-sans text-[9px] uppercase tracking-[0.16em] text-gold-300/80">Origin</dt>
                <dd className="mt-1 break-words text-[11px] leading-relaxed text-ivory-200/75">
                  {activeLine.origins.join(' · ')}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-sans text-[9px] uppercase tracking-[0.16em] text-gold-300/80">Packaging</dt>
                <dd className="mt-1 break-words text-[11px] leading-relaxed text-ivory-200/75">
                  {activeLine.packaging.join(' · ')}
                </dd>
              </div>
            </dl>

            <ul className="mt-4 grid min-w-0 gap-2 sm:grid-cols-3">
              {activeLine.pins.map((pin) => (
                <li key={pin.id} className="min-w-0 border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <p className="break-words font-sans text-[9px] uppercase leading-snug tracking-[0.12em] text-ivory-400/70">
                    {pin.label}
                  </p>
                  <p className="mt-1 break-words font-sans text-[11px] font-semibold text-gold-200">
                    {pin.value}
                  </p>
                  <p className="mt-1.5 break-words font-sans text-[10px] leading-relaxed text-ivory-300/60">
                    {pin.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={toggleBox}
              disabled={transitioning}
              className="min-w-0 border border-gold-400 bg-gold-500 px-3 py-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-navy-950 transition-colors hover:bg-gold-300 disabled:cursor-wait disabled:opacity-70 sm:px-4"
            >
              {transitioning ? (viewMode === 'entering' ? 'Entering…' : 'Exiting…') : inside ? 'Exit Box' : 'Enter Container'}
            </button>
            <button
              type="button"
              onClick={() => takeManualControl(1)}
              aria-pressed={manualOpen === 1}
              className={cn(
                'min-w-0 border px-3 py-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.1em] transition-colors sm:px-4',
                manualOpen === 1
                  ? 'border-gold-500/60 bg-gold-500/15 text-gold-200'
                  : 'border-white/15 text-ivory-200/75 hover:border-white/30 hover:text-ivory-100',
              )}
            >
              Open Product
            </button>
            <button
              type="button"
              onClick={() => takeManualControl(0)}
              aria-pressed={manualOpen === 0}
              className={cn(
                'min-w-0 border px-3 py-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.1em] transition-colors sm:px-4',
                manualOpen === 0
                  ? 'border-ivory-200/35 bg-white/[0.08] text-ivory-100'
                  : 'border-white/15 text-ivory-200/75 hover:border-white/30 hover:text-ivory-100',
              )}
            >
              Close Product
            </button>
            <button
              type="button"
              onClick={() => setResetSignal((value) => value + 1)}
              className="min-w-0 border border-white/15 px-3 py-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.1em] text-gold-200 transition-colors hover:border-gold-500/50 sm:px-4"
            >
              Reset 360° View
            </button>
            <Link
              to="/contact"
              className="col-span-2 inline-flex min-w-0 items-center justify-center border border-gold-500/35 px-4 py-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-ivory-100 transition-colors hover:border-gold-400/70 hover:bg-gold-500/10 sm:col-span-1"
            >
              Request a quote
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
