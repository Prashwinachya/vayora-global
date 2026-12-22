/**
 * Copy and configuration for the /agricultural-exports experience.
 *
 * Everything the page renders — product lines, spec pins, catalog tabs,
 * container classes, the QA pipeline and the quote form options — lives here so
 * the presentation components stay purely structural.
 */

export type ProductId = 'coconut' | 'spices' | 'cashew';

export interface SpecPin {
  id: string;
  label: string;
  value: string;
  detail: string;
  /** Anchor on the model in local world units. */
  position: [number, number, number];
}

export interface ProductLine {
  id: ProductId;
  /** Chapter numeral used across the selector bar and spec sheets. */
  index: string;
  name: string;
  tagline: string;
  variants: string[];
  summary: string;
  origins: string[];
  packaging: string[];
  grades: string[];
  pins: [SpecPin, SpecPin, SpecPin];
  /** Tailwind gradient stops for the selector chip (from-/to- classes). */
  swatch: string;
  accent: string;
}

export const ORIGIN_BADGE = 'Karnataka & Malabar Coast Origin';

export const PRODUCT_LINES: ProductLine[] = [
  {
    id: 'coconut',
    index: '01',
    name: 'Export Coconuts',
    tagline: 'Semi-husked & fully dehusked',
    variants: ['Semi-Husked', 'Fully Dehusked'],
    summary:
      'Bulk coconut volumes drawn from the Malabar Coast belt, graded for shell integrity, kernel fill and water content before they are packed into hinged export crates.',
    origins: ['Mangalore', 'Udupi', 'Kasaragod'],
    packaging: ['Hinged walnut export crate', 'Ventilated mesh liner', 'Moisture barrier wrap'],
    grades: ['Semi-Husked', 'Fully Dehusked', 'Tender-Grade Select'],
    pins: [
      {
        id: 'kernel-thickness',
        label: 'Kernel Thickness',
        value: '12–14 mm',
        detail: 'Calibrated across the split face so every crate ships a consistent kernel fill.',
        position: [0.1, 0.64, 0.42],
      },
      {
        id: 'moisture',
        label: 'Moisture Content',
        value: 'Lot-verified',
        detail: 'Every batch is moisture-checked at intake and again immediately before dispatch.',
        position: [-0.34, 0.52, 0.44],
      },
      {
        id: 'shelf-life',
        label: 'Shelf Life',
        value: '60 Days',
        detail: 'Controlled-humidity handling sustains a 60-day window in transit and on arrival.',
        position: [0.42, 0.44, 0.44],
      },
    ],
    swatch: 'from-forest-700 to-obsidian-900',
    accent: '#D4AF37',
  },
  {
    id: 'spices',
    index: '02',
    name: 'Whole Indian Spices',
    tagline: 'Pepper · Cardamom · Turmeric · Cloves',
    variants: ['Black Pepper', 'Green Cardamom', 'Turmeric', 'Cloves'],
    summary:
      'High-aroma whole spices held in vacuum-sealed glass and brushed-gold sample canisters, with volatile-oil grading recorded against every consignment.',
    origins: ['Kodagu', 'Chikkamagaluru', 'Wayanad'],
    packaging: ['Vacuum-sealed glass canister', 'Brushed-gold screw lid', 'Aroma lock sachet'],
    grades: ['Tellicherry Garbled Special Extra Bold', 'AGEB Cardamom', 'Finger Turmeric', 'Hand-Picked Cloves'],
    pins: [
      {
        id: 'piperine',
        label: 'Piperine / Volatile Oil %',
        value: 'Lab assayed',
        detail: 'Aroma and piperine content are assayed per lot and printed on the grading sheet.',
        position: [-0.42, 1.36, 0.3],
      },
      {
        id: 'moisture',
        label: 'Moisture Level',
        value: '< 11 %',
        detail: 'Held below 11% through warehouse storage so volatile oils stay intact to arrival.',
        position: [-0.42, 0.74, 0.38],
      },
      {
        id: 'asta',
        label: 'ASTA Export Grade',
        value: 'Clean / ASTA',
        detail: 'Cleaned to ASTA-line specification with destoning, metal detection and hand sorting.',
        position: [0.62, 0.52, 0.44],
      },
    ],
    swatch: 'from-forest-600 to-forest-900',
    accent: '#9CCfA0',
  },
  {
    id: 'cashew',
    index: '03',
    name: 'Cashew Kernels & Agro',
    tagline: 'Whole kernels · Vacuum barrier packs',
    variants: ['W180', 'W240', 'W320'],
    summary:
      'Whole cashew kernels graded by count per pound, vacuum-packed and nitrogen flushed inside branded Vayora Global shipping boxes for long-haul reefer freight.',
    origins: ['Udupi', 'Dakshina Kannada', 'Kundapura'],
    packaging: ['Nitrogen-flushed barrier pack', 'Branded Vayora shipping box', 'Purity seal'],
    grades: ['W180 King', 'W240 Premium', 'W320 Standard'],
    pins: [
      {
        id: 'size-grade',
        label: 'Kernel Size Grade',
        value: 'W180 / W240',
        detail: 'Count-per-pound grading keeps whole kernels within a 1.7% size band.',
        position: [0.5, 1.58, 0.3],
      },
      {
        id: 'broken',
        label: 'Broken Percentage',
        value: '< 5 %',
        detail: 'Mechanical peeling and hand finishing cap broken kernels below the 5% export line.',
        position: [-0.5, 1.58, 0.28],
      },
      {
        id: 'vacuum',
        label: 'Vacuum Nitrogen Flush',
        value: 'Applied',
        detail: 'Barrier packs are vacuum drawn and nitrogen flushed to replace headspace oxygen.',
        position: [0, 0.44, 0.78],
      },
    ],
    swatch: 'from-gold-600 to-obsidian-900',
    accent: '#E3C566',
  },
];

export function getProductLine(id: ProductId): ProductLine {
  const line = PRODUCT_LINES.find((entry) => entry.id === id);
  if (!line) throw new Error(`Unknown product line: ${id}`);
  return line;
}

/* ------------------------------------------------------------------ *
 * Product story chapters
 * ------------------------------------------------------------------ */

export interface StageChapter {
  id: number;
  kicker: string;
  title: string;
  body: string;
  /** Which edge the kinetic copy whips in from. */
  side: 'left' | 'right';
  metric: { label: string; value: string };
}

export const STAGE_CHAPTERS: StageChapter[] = [
  {
    id: 0,
    kicker: 'Chapter 01 · Origin',
    title: 'Sourced on the Malabar Coast',
    body: 'Rotate the full crate 360° to inspect grain, joinery and the stencilled export seal before the lid ever moves.',
    side: 'left',
    metric: { label: 'Inspected lots', value: 'Per consignment' },
  },
  {
    id: 1,
    kicker: 'Chapter 02 · Reveal',
    title: 'Open the crate, split the nut',
    body: 'The hinged lid swings clear and the product separates into its export layers — outer shell, inner shell, kernel and core.',
    side: 'right',
    metric: { label: 'Export layers', value: 'Shell · Kernel · Core' },
  },
  {
    id: 2,
    kicker: 'Chapter 03 · Spec',
    title: 'Close on the quality pins',
    body: 'The camera pushes in and three live spec pins lock onto the graded surfaces with measured export tolerances.',
    side: 'left',
    metric: { label: 'Spec pins', value: '3 interactive' },
  },
  {
    id: 3,
    kicker: 'Chapter 04 · Ship',
    title: 'Locked for shipping',
    body: 'Every layer folds back together and the crate locks into transit mode, sealed and stencilled for dispatch.',
    side: 'right',
    metric: { label: 'Transit mode', value: 'Sealed & stencilled' },
  },
];

/* ------------------------------------------------------------------ *
 * Shipping corridors
 * ------------------------------------------------------------------ */

export const CORRIDORS = [
  'MANGALORE PORT',
  'JEBEL ALI DUBAI',
  'ABU DHABI',
  'DOHA',
  'MUSCAT',
  'ROTTERDAM',
] as const;

export const EXPORT_STATS = [
  { label: 'Primary corridor', value: 'Karnataka → UAE' },
  { label: 'Compliance', value: 'APEDA compliant' },
  { label: 'Dispatch', value: 'Mangalore Port' },
  { label: 'Product lines', value: 'Coconut · Spice · Cashew' },
] as const;

/* ------------------------------------------------------------------ *
 * Catalog
 * ------------------------------------------------------------------ */

export type CatalogTabId = 'coconut' | 'spices' | 'cashew' | 'custom';

export interface CatalogItem {
  name: string;
  grade: string;
  note: string;
  hs: string;
  /** Bulk packing density, kg per cubic metre. */
  density: number;
  unit: string;
}

export interface CatalogTab {
  id: CatalogTabId;
  label: string;
  blurb: string;
  items: CatalogItem[];
}

export const CATALOG_TABS: CatalogTab[] = [
  {
    id: 'coconut',
    label: 'Coconuts',
    blurb: 'Semi-husked and fully dehusked volumes graded for shell, kernel and water fill.',
    items: [
      { name: 'Semi-Husked Coconut', grade: 'Grade A / B', note: 'Husk retained for transit protection', hs: '0801.19', density: 340, unit: 'kg / m³' },
      { name: 'Fully Dehusked Coconut', grade: 'Mill Grade', note: 'Shell cleaned and sized for oil mills', hs: '0801.19', density: 380, unit: 'kg / m³' },
      { name: 'Tender Coconut Select', grade: 'Premium', note: 'Lot-verified moisture and water fill', hs: '0801.19', density: 360, unit: 'kg / m³' },
    ],
  },
  {
    id: 'spices',
    label: 'Whole Spices',
    blurb: 'Aroma-forward whole spices with volatile-oil grading recorded per consignment.',
    items: [
      { name: 'Black Pepper', grade: 'Tellicherry TGSEB', note: 'Piperine assayed per lot', hs: '0904.11', density: 600, unit: 'kg / m³' },
      { name: 'Green Cardamom', grade: 'AGEB 8 mm+', note: 'Hand-sorted whole pods', hs: '0908.31', density: 420, unit: 'kg / m³' },
      { name: 'Turmeric Finger', grade: 'Finger / Bulb', note: 'Curcumin tested, double polished', hs: '0910.30', density: 640, unit: 'kg / m³' },
      { name: 'Cloves', grade: 'Hand-Picked', note: 'Headless fraction removed', hs: '0907.10', density: 540, unit: 'kg / m³' },
    ],
  },
  {
    id: 'cashew',
    label: 'Cashews',
    blurb: 'Whole cashew kernels graded by count-per-pound and nitrogen flushed for long transit.',
    items: [
      { name: 'Cashew W180', grade: 'King Grade', note: 'Largest whole kernels', hs: '0801.32', density: 620, unit: 'kg / m³' },
      { name: 'Cashew W240', grade: 'Premium Whole', note: 'Core export count', hs: '0801.32', density: 620, unit: 'kg / m³' },
      { name: 'Cashew W320', grade: 'Standard Whole', note: 'High-volume grade', hs: '0801.32', density: 620, unit: 'kg / m³' },
    ],
  },
  {
    id: 'custom',
    label: 'Custom Agro-Sourcing',
    blurb: 'Mixed or bespoke agro-commodity programs sourced, graded and consolidated to your spec.',
    items: [
      { name: 'Mixed Commodity Program', grade: 'Buyer Spec', note: 'Multi-line consolidation in one container', hs: 'On request', density: 520, unit: 'kg / m³' },
      { name: 'Private-Label Packing', grade: 'Buyer Brand', note: 'Retail and food-service pack formats', hs: 'On request', density: 500, unit: 'kg / m³' },
      { name: 'Forward Contract Sourcing', grade: 'Seasonal', note: 'Locked volume across harvest windows', hs: 'On request', density: 520, unit: 'kg / m³' },
    ],
  },
];

/* ------------------------------------------------------------------ *
 * Container load classes
 * ------------------------------------------------------------------ */

export type LoadClassId = 'trial' | 'fcl20' | 'fcl40';

export interface LoadClass {
  id: LoadClassId;
  label: string;
  short: string;
  /** Usable volume for palletised cargo, cubic metres. */
  volume: number;
  /** Maximum net payload, kilograms. */
  payload: number;
  modes: string;
  transit: string;
  note: string;
}

export const LOAD_CLASSES: LoadClass[] = [
  {
    id: 'trial',
    label: '1 Ton Trial',
    short: 'Trial',
    volume: 1.6,
    payload: 1000,
    modes: 'Air freight / Sea LCL',
    transit: '6–11 days',
    note: 'First-order sample & trial lot',
  },
  {
    id: 'fcl20',
    label: '20ft FCL Container',
    short: '20ft FCL',
    volume: 28,
    payload: 20000,
    modes: 'Sea FCL',
    transit: '14–19 days',
    note: 'Single-commodity palletised load',
  },
  {
    id: 'fcl40',
    label: '40ft High-Cube Reefer',
    short: '40ft Reefer',
    volume: 60,
    payload: 26000,
    modes: 'Sea FCL · Temperature controlled',
    transit: '14–19 days',
    note: 'Mixed or single-commodity reefer load',
  },
];

/* ------------------------------------------------------------------ *
 * Quality-assurance pipeline
 * ------------------------------------------------------------------ */

export interface PipelineStep {
  index: string;
  title: string;
  summary: string;
  checks: string[];
}

export const PIPELINE_STEPS: PipelineStep[] = [
  {
    index: '01',
    title: 'Direct Farm Sourcing & Grading',
    summary:
      'Coconut, spice and cashew volumes are aggregated from mapped farm clusters and graded at intake against your purchase specification.',
    checks: ['Mapped farm clusters', 'Intake visual grading', 'Count-per-pound calibration'],
  },
  {
    index: '02',
    title: 'Lab Moisture, Aflatoxin & Phytosanitary Testing',
    summary:
      'Every consignment is tested for moisture, aflatoxin and phytosanitary compliance before it is cleared for packing.',
    checks: ['Moisture assay', 'Aflatoxin screen', 'Phytosanitary certificate'],
  },
  {
    index: '03',
    title: 'APEDA-Compliant Packaging & Port Dispatch',
    summary:
      'Approved packing houses seal, stencil and containerise the load for dispatch through Mangalore Port and onward corridors.',
    checks: ['APEDA-approved packing', 'Container seal & stencil', 'Port dispatch to corridor'],
  },
];

/* ------------------------------------------------------------------ *
 * Quote form options
 * ------------------------------------------------------------------ */

export interface Option {
  value: string;
  label: string;
}

export const QUOTE_CATEGORIES: Option[] = [
  { value: 'coconuts', label: 'Coconuts' },
  { value: 'spices', label: 'Whole Spices' },
  { value: 'cashews', label: 'Cashews' },
  { value: 'other', label: 'Other Agro' },
];

export const QUOTE_VOLUMES: Option[] = [
  { value: 'sample', label: 'Sample Box' },
  { value: 'trial-1t', label: '1 Ton Trial' },
  { value: 'fcl-20', label: '20ft FCL' },
  { value: 'fcl-40', label: '40ft FCL' },
];

export const DESTINATION_PORTS = [
  'Jebel Ali, Dubai (AE)',
  'Khalifa Port, Abu Dhabi (AE)',
  'Hamad Port, Doha (QA)',
  'Sohar / Salalah, Oman (OM)',
  'Jeddah Islamic Port (SA)',
  'Rotterdam (NL)',
  'Hamburg (DE)',
  'Singapore (SG)',
  'Other — confirm with Vayora',
] as const;
