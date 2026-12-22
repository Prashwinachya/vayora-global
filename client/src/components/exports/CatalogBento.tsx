import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CATALOG_TABS,
  LOAD_CLASSES,
  type CatalogTabId,
  type LoadClassId,
} from '../../lib/exportContent';
import { cn } from '../../lib/utils';

const WHIP: [number, number, number, number] = [0.16, 1, 0.3, 1];

const REVEAL = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.18 },
  transition: { duration: 0.45, ease: WHIP },
} as const;

function formatWeight(kg: number): string {
  return kg >= 1000 ? `${(kg / 1000).toFixed(1)} t` : `${Math.round(kg)} kg`;
}

/**
 * Full export catalog with filterable tabs plus an interactive container load
 * calculator. The estimator resolves the binding constraint — usable volume or
 * net payload — so the quoted tonnage is always the realistic figure.
 */
export function CatalogBento() {
  const [tabId, setTabId] = useState<CatalogTabId>(CATALOG_TABS[0].id);
  const [itemIndex, setItemIndex] = useState(0);
  const [loadId, setLoadId] = useState<LoadClassId>('fcl20');
  const [units, setUnits] = useState(1);

  const tab = useMemo(
    () => CATALOG_TABS.find((entry) => entry.id === tabId) ?? CATALOG_TABS[0],
    [tabId],
  );
  const item = tab.items[Math.min(itemIndex, tab.items.length - 1)];
  const load = LOAD_CLASSES.find((entry) => entry.id === loadId) ?? LOAD_CLASSES[0];

  const byVolume = load.volume * item.density;
  const perLoad = Math.min(byVolume, load.payload);
  const volumeLimited = byVolume <= load.payload;
  const totalNet = perLoad * units;
  const totalVolume = (volumeLimited ? load.volume : load.payload / item.density) * units;

  function selectTab(next: CatalogTabId) {
    setTabId(next);
    setItemIndex(0);
  }

  return (
    <section id="catalog" className="relative scroll-mt-24 bg-obsidian-950 px-5 py-24 lg:px-14 lg:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_50%_0%,rgba(13,40,30,0.55),transparent_70%)]" />

      <div className="relative mx-auto max-w-content">
        <motion.div {...REVEAL} className="max-w-3xl">
          <p className="kicker text-metal-400">Export catalog</p>
          <h2 className="mt-4 font-serif text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.04] text-porcelain-100">
            Every line we ship, priced against real container maths.
          </h2>
          <p className="mt-5 max-w-prose2 font-sans text-[14px] leading-[1.85] text-porcelain-300/[0.65]">
            Filter the catalog by commodity, then size a load against a 1-ton trial, a 20ft FCL or a 40ft high-cube
            reefer. The estimator applies the actual binding limit — usable volume or net payload — before it reports a
            tonnage.
          </p>
        </motion.div>

        {/* Filterable tabs */}
        <motion.div
          {...REVEAL}
          className="mt-10 flex flex-wrap items-center gap-2 border-b border-porcelain-100/10 pb-4"
        >
          {CATALOG_TABS.map((entry) => {
            const selected = entry.id === tabId;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => selectTab(entry.id)}
                aria-pressed={selected}
                className={cn(
                  'rounded-full border px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-300 ease-whip',
                  selected
                    ? 'border-metal-500/60 bg-metal-500/15 text-metal-200'
                    : 'border-porcelain-100/10 text-porcelain-300/60 hover:border-porcelain-100/25 hover:text-porcelain-100',
                )}
              >
                {entry.label}
              </button>
            );
          })}
        </motion.div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
          {/* Bento grid of catalog items */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <p className="sm:col-span-2 font-sans text-[12.5px] leading-relaxed text-porcelain-300/[0.55]">{tab.blurb}</p>
            {tab.items.map((entry, index) => (
              <motion.button
                key={`${tab.id}-${entry.name}`}
                type="button"
                onClick={() => setItemIndex(index)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, ease: WHIP, delay: index * 0.05 }}
                aria-pressed={index === itemIndex}
                className={cn(
                  'group flex h-full flex-col justify-between gap-6 rounded-[4px] border p-5 text-left transition-all duration-300 ease-whip',
                  index === itemIndex
                    ? 'border-metal-500/50 bg-[linear-gradient(150deg,rgba(212,175,55,0.1),rgba(7,9,8,0.6))]'
                    : 'border-porcelain-100/10 bg-porcelain-100/[0.03] hover:border-porcelain-100/25 hover:bg-porcelain-100/[0.05]',
                )}
              >
                <div>
                  <span className="font-sans text-[9.5px] uppercase tracking-[0.2em] text-metal-400/80">
                    HS {entry.hs}
                  </span>
                  <h3 className="mt-2 font-serif text-[20px] leading-snug text-porcelain-100">{entry.name}</h3>
                  <p className="mt-2 font-sans text-[12px] leading-relaxed text-porcelain-300/[0.55]">{entry.note}</p>
                </div>
                <div className="flex items-end justify-between gap-3 border-t border-porcelain-100/10 pt-3">
                  <span className="font-sans text-[10.5px] uppercase tracking-[0.14em] text-porcelain-400/[0.55]">
                    {entry.grade}
                  </span>
                  <span className="font-sans text-[11px] tabular-nums text-porcelain-200/70">
                    {entry.density} {entry.unit}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Container load calculator */}
          <motion.div
            {...REVEAL}
            className="flex flex-col rounded-[4px] border border-porcelain-100/[0.12] bg-[linear-gradient(170deg,rgba(13,40,30,0.55),rgba(7,9,8,0.85))] p-5 backdrop-blur-xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-[20px] leading-snug text-porcelain-100">Container load calculator</h3>
              <span className="font-sans text-[9.5px] uppercase tracking-[0.2em] text-metal-400/80">Estimate</span>
            </div>

            <p className="mt-2 font-sans text-[11.5px] leading-relaxed text-porcelain-300/50">
              Calculating <span className="text-porcelain-100">{item.name}</span>
            </p>

            <fieldset className="mt-5">
              <legend className="mb-2 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-porcelain-400/[0.55]">
                Shipment class
              </legend>
              <div className="flex flex-col gap-1.5">
                {LOAD_CLASSES.map((entry) => {
                  const selected = entry.id === loadId;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setLoadId(entry.id)}
                      aria-pressed={selected}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-[3px] border px-3.5 py-2.5 text-left transition-all duration-300 ease-whip',
                        selected
                          ? 'border-metal-500/[0.55] bg-metal-500/[0.12]'
                          : 'border-porcelain-100/10 hover:border-porcelain-100/25',
                      )}
                    >
                      <span className="min-w-0">
                        <span
                          className={cn(
                            'block font-sans text-[12px] font-medium',
                            selected ? 'text-metal-200' : 'text-porcelain-200/80',
                          )}
                        >
                          {entry.label}
                        </span>
                        <span className="mt-0.5 block font-sans text-[10.5px] text-porcelain-400/50">
                          {entry.modes}
                        </span>
                      </span>
                      <span className="shrink-0 font-sans text-[10.5px] tabular-nums text-porcelain-300/60">
                        {entry.volume} m³
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-5">
              <span className="font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-porcelain-400/[0.55]">
                Loads required
              </span>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setUnits((value) => Math.max(1, value - 1))}
                  aria-label="Fewer loads"
                  className="flex h-9 w-9 items-center justify-center rounded-[3px] border border-porcelain-100/15 font-sans text-[15px] text-porcelain-200/80 transition-colors duration-300 hover:border-metal-500/60 hover:text-metal-200"
                >
                  −
                </button>
                <span className="flex h-9 min-w-[62px] items-center justify-center rounded-[3px] border border-porcelain-100/[0.12] bg-porcelain-100/[0.04] font-sans text-[13px] tabular-nums text-porcelain-100">
                  {units}
                </span>
                <button
                  type="button"
                  onClick={() => setUnits((value) => Math.min(9, value + 1))}
                  aria-label="More loads"
                  className="flex h-9 w-9 items-center justify-center rounded-[3px] border border-porcelain-100/15 font-sans text-[15px] text-porcelain-200/80 transition-colors duration-300 hover:border-metal-500/60 hover:text-metal-200"
                >
                  +
                </button>
                <span className="font-sans text-[10.5px] text-porcelain-400/50">
                  {units === 1 ? 'single shipment' : 'consolidated shipment'}
                </span>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-porcelain-100/[0.12] pt-5">
              <div>
                <dt className="font-sans text-[9.5px] uppercase tracking-[0.18em] text-porcelain-400/[0.55]">
                  Est. net weight
                </dt>
                <dd className="mt-1 font-serif text-[24px] leading-none text-metal-300">{formatWeight(totalNet)}</dd>
              </div>
              <div>
                <dt className="font-sans text-[9.5px] uppercase tracking-[0.18em] text-porcelain-400/[0.55]">
                  Volume occupied
                </dt>
                <dd className="mt-1 font-serif text-[24px] leading-none text-porcelain-100">
                  {totalVolume.toFixed(1)} m³
                </dd>
              </div>
              <div>
                <dt className="font-sans text-[9.5px] uppercase tracking-[0.18em] text-porcelain-400/[0.55]">
                  Binding limit
                </dt>
                <dd className="mt-1 flex items-center gap-2 font-sans text-[12px] text-porcelain-200/80">
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      volumeLimited ? 'bg-forest-600' : 'bg-metal-500',
                    )}
                  />
                  {volumeLimited ? 'Volume-limited' : 'Payload-limited'}
                </dd>
              </div>
              <div>
                <dt className="font-sans text-[9.5px] uppercase tracking-[0.18em] text-porcelain-400/[0.55]">
                  Transit window
                </dt>
                <dd className="mt-1 font-sans text-[12px] text-porcelain-200/80">{load.transit}</dd>
              </div>
            </dl>

            <p className="mt-5 font-sans text-[10.5px] leading-relaxed text-porcelain-400/[0.45]">
              Estimated at {item.density} kg/m³ bulk packing density for {item.name.toLowerCase()}. Final tonnage is
              confirmed against the packed and sealed consignment.
            </p>

            <a
              href="#quote"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-metal-500 px-5 py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-obsidian-950 transition-colors duration-300 ease-whip hover:bg-metal-400"
            >
              Request this load
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
