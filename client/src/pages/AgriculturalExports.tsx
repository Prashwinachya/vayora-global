import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { buildTextureLibrary, disposeTextureLibrary, type TextureLibrary } from '../lib/procedural';
import { EXPORT_STATS } from '../lib/exportContent';
import { Preloader } from '../components/exports/Preloader';
import { ExportStage } from '../components/exports/ExportStage';
import { CorridorMarquee } from '../components/exports/CorridorMarquee';
import { CatalogBento } from '../components/exports/CatalogBento';
import { PipelineTimeline } from '../components/exports/PipelineTimeline';
import { QuoteForm } from '../components/exports/QuoteForm';

const WHIP: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * /agricultural-exports — the procedural 3D multi-commodity export experience.
 *
 * The texture library is painted before the scene mounts so the sticky stage
 * never renders a half-textured model, and the preloader percentage is driven
 * by the real bake progress.
 */
export default function AgriculturalExports() {
  const [library, setLibrary] = useState<TextureLibrary | null>(null);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const libraryRef = useRef<TextureLibrary | null>(null);

  useEffect(() => {
    let active = true;

    buildTextureLibrary((value) => {
      if (active) setProgress(value);
    })
      .then((built) => {
        if (!active) {
          disposeTextureLibrary(built);
          return;
        }
        libraryRef.current = built;
        setProgress(1);
        setLibrary(built);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFailed(error instanceof Error ? error.message : 'The procedural textures could not be generated.');
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(
    () => () => {
      if (libraryRef.current) {
        disposeTextureLibrary(libraryRef.current);
        libraryRef.current = null;
      }
    },
    [],
  );

  function retry() {
    setFailed(null);
    setProgress(0);
    setAttempt((value) => value + 1);
  }

  return (
    <div className="bg-obsidian-950">
      <Preloader progress={progress} visible={!library && !failed} />

      {/* Lead-in band: page heading, origin and headline export metrics */}
      <section className="relative overflow-hidden bg-obsidian-950 px-5 pt-28 pb-12 lg:px-14 lg:pt-36 lg:pb-16">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_22%_10%,rgba(13,40,30,0.75),transparent_60%)]" />
        <div className="relative mx-auto max-w-content">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
            <motion.div
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: WHIP }}
            >
              <p className="kicker text-metal-400">Global agricultural exports</p>
              <h1 className="mt-5 font-serif text-[clamp(2.3rem,6.2vw,4.4rem)] leading-[0.98] text-porcelain-100">
                Coconut, whole spice and cashew volumes shipped from Karnataka to the Gulf and beyond.
              </h1>
              <p className="mt-6 max-w-prose2 font-sans text-[14.5px] leading-[1.9] text-porcelain-300/70">
                Vayora Global aggregates, grades and containerises Indian agro-commodities — semi-husked and fully
                dehusked coconuts, Tellicherry pepper, AGEB cardamom, turmeric, cloves and count-graded cashew kernels
                — under APEDA-compliant documentation.
              </p>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: WHIP, delay: 0.08 }}
              className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-porcelain-100/[0.12] pt-6"
            >
              {EXPORT_STATS.map((entry) => (
                <div key={entry.label}>
                  <dt className="font-sans text-[9.5px] uppercase tracking-[0.2em] text-porcelain-400/50">
                    {entry.label}
                  </dt>
                  <dd className="mt-1.5 font-sans text-[12.5px] leading-snug text-porcelain-100">{entry.value}</dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </div>
      </section>

      {failed ? (
        <section className="bg-obsidian-950 px-5 py-12 lg:px-14">
          <div className="mx-auto max-w-content rounded-[4px] border border-red-400/40 bg-red-500/[0.07] p-8">
            <h2 className="font-serif text-[24px] leading-tight text-porcelain-100">
              The 3D stage could not be prepared
            </h2>
            <p className="mt-3 font-sans text-[13px] leading-relaxed text-porcelain-300/70">{failed}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-metal-500 px-5 py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-obsidian-950 transition-colors duration-300 ease-whip hover:bg-metal-400"
            >
              Regenerate textures
            </button>
          </div>
        </section>
      ) : library ? (
        <ExportStage textures={library} />
      ) : (
        <div
          className="h-[min(76svh,700px)] min-h-[480px] bg-obsidian-950 max-md:h-[min(78svh,720px)] max-md:min-h-[560px]"
          aria-hidden
        />
      )}

      <CorridorMarquee />

      <CatalogBento />
      <PipelineTimeline />
      <QuoteForm />
    </div>
  );
}
