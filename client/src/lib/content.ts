import { PHOTO } from './media';

export interface NavItem {
  label: string;
  to: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Products', to: '/products' },
  { label: 'How We Work', to: '/how-we-work' },
  { label: 'Contact', to: '/contact' },
];

export interface ServiceContent {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  description: string[];
  deliverables: string[];
  icon: string;
  image: string;
}

export const SERVICES: ServiceContent[] = [
  {
    slug: 'global-exports',
    title: 'Global Exports',
    kicker: 'Origin to buyer',
    summary:
      'We take goods from producers and mills in origin markets and move them, fully documented, to buyers anywhere in the world.',
    description: [
      'Our export desk works from the origin side of the transaction. We consolidate product from qualified producers, supervise loading, arrange inspection where the buyer requires it, and assemble the complete document set — commercial invoice, packing list, certificate of origin, bill of lading and any buyer-specific certificates — before the vessel or aircraft departs.',
      'Every export mandate is priced and confirmed against an agreed Incoterm, so responsibility, cost and risk are unambiguous from the first quotation through to discharge.',
    ],
    deliverables: [
      'Origin sourcing, grading and consolidation',
      'Loading supervision and weight verification',
      'Pre-shipment inspection coordination',
      'Complete export documentation set',
      'FOB, CFR, CIF and DAP terms',
    ],
    icon: 'Ship',
    image: PHOTO.cargoShipDeck,
  },
  {
    slug: 'global-imports',
    title: 'Global Imports',
    kicker: 'World to your market',
    summary:
      'We bring products into your market with customs-ready paperwork, transparent landed costing and a single point of accountability.',
    description: [
      'On the import side we act for buyers who need product sourced abroad without managing a dozen suppliers. We identify and qualify the manufacturing source, agree specification and inspection criteria, and handle the movement of goods into your market with documentation prepared for clearance on arrival.',
      'Where it helps, we structure shipments so that a mixed order from several suppliers arrives as one consolidated consignment — one set of documents, one delivery, less administration for your team.',
    ],
    deliverables: [
      'Supplier identification and qualification',
      'Specification and sampling sign-off',
      'Consolidation of multi-supplier orders',
      'Import documentation prepared for clearance',
      'Landed cost breakdown per consignment',
    ],
    icon: 'PackageCheck',
    image: PHOTO.warehouseRows,
  },
  {
    slug: 'product-sourcing',
    title: 'Product Sourcing',
    kicker: 'Specification first',
    summary:
      'Tell us the product, the specification and the volume. We find, verify and price it — with samples before commitment.',
    description: [
      'Sourcing is where most cross-border orders succeed or fail, so we treat it as an engineering problem rather than a shopping exercise. We translate your requirement into a written specification, shortlist producers able to meet it, and verify capability before any commercial commitment is made.',
      'You receive comparable, like-for-like offers with declared grades, tolerances, packaging and lead times. Samples are arranged where the product allows, so the decision is made on evidence rather than on a photograph.',
    ],
    deliverables: [
      'Written specification and tolerance sheet',
      'Shortlist of verified producers',
      'Comparative pricing, like for like',
      'Sample coordination and approval',
      'Packaging, labelling and private-label options',
    ],
    icon: 'Search',
    image: PHOTO.qualityInspection,
  },
  {
    slug: 'trade-logistics',
    title: 'Trade Logistics',
    kicker: 'Moving with certainty',
    summary:
      'Sea, air and overland freight — including cold chain and heavy cargo — with tracking, documentation and customs coordination.',
    description: [
      'We plan the route around the cargo rather than the other way round. Full container load, less than container load, break-bulk, reefer and air freight are all arranged against agreed transit expectations, with bookings confirmed and tracking shared as the consignment moves.',
      'Temperature-controlled cargo is handled with documented cold-chain records. Out-of-gauge and project cargo is planned with the carriers in advance, including lifting, lashing and route survey where required.',
    ],
    deliverables: [
      'Multimodal routing: sea, air, road, rail',
      'FCL, LCL, break-bulk and project cargo',
      'Reefer and temperature-controlled shipments',
      'Freight booking and live tracking updates',
      'Customs documentation coordination',
    ],
    icon: 'Route',
    image: PHOTO.portCranesDetail,
  },
];

export interface ProcessStep {
  step: string;
  title: string;
  summary: string;
  detail: string;
  icon: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Enquiry & Requirements',
    summary: 'You tell us the product, specification, volume, destination and timeline.',
    detail:
      'Everything starts with a short brief. Share the product, the specification or grade you need, the volume you are working to, the destination and when you need it there. If some details are still open, we help define them — that is part of the work.',
    icon: 'ClipboardList',
  },
  {
    step: '02',
    title: 'Sourcing & Supplier Verification',
    summary: 'We identify capable producers and verify them before any commitment.',
    detail:
      'We shortlist producers against your requirement and verify them on the ground — capacity, process control, packing standards and documentation history. Nothing is offered to you until we are satisfied that the source can deliver consistently, batch after batch.',
    icon: 'Factory',
  },
  {
    step: '03',
    title: 'Quotation & Commercial Terms',
    summary: 'A priced offer with Incoterm, lead time and payment terms stated clearly.',
    detail:
      'You receive a written offer setting out unit price, Incoterm, port pair, packing, lead time, payment terms and validity. Where more than one grade or route is available you receive like-for-like options so the comparison is genuinely meaningful.',
    icon: 'FileSpreadsheet',
  },
  {
    step: '04',
    title: 'Quality Control & Documentation',
    summary: 'Inspection, certificates and a complete document set prepared before departure.',
    detail:
      'Before loading we verify what has actually been produced: quantity, specification, packing and labelling. Third-party inspection is arranged where required. The full document set — invoice, packing list, certificate of origin, bill of lading and any product certificates — is prepared and checked against the order.',
    icon: 'ShieldCheck',
  },
  {
    step: '05',
    title: 'Shipment, Tracking & Delivery',
    summary: 'Booking, live tracking, customs coordination and delivery to the agreed point.',
    detail:
      'We book the movement, monitor it as it progresses and keep you informed at each milestone. Customs documentation is coordinated for the destination, and delivery is arranged to the point agreed under the Incoterm. The consignment is only complete when it has landed and been handed over.',
    icon: 'Anchor',
  },
];

export interface Pillar {
  title: string;
  description: string;
  icon: string;
}

/** How we operate — statements of method, not of past performance. */
export const PILLARS: Pillar[] = [
  {
    title: 'Producer-level sourcing',
    description:
      'We buy close to the source, dealing directly with producers and mills so specification and price are agreed where the product is actually made.',
    icon: 'Factory',
  },
  {
    title: 'Documentation discipline',
    description:
      'Paperwork is prepared and cross-checked before cargo moves. Clean documents are what keep a consignment moving through customs without delay.',
    icon: 'FileCheck2',
  },
  {
    title: 'Multimodal reach',
    description:
      'Sea, air, road and rail freight — including reefer and project cargo — planned around the goods rather than a fixed service template.',
    icon: 'Route',
  },
  {
    title: 'One accountable contact',
    description:
      'A single point of contact from first enquiry to landed delivery, so you are never chasing several intermediaries for a status update.',
    icon: 'UserCheck',
  },
];

export const HOME_MARQUEE = [
  'Global Exports',
  'Global Imports',
  'Product Sourcing',
  'Trade Logistics',
  'Pre-shipment Inspection',
  'Cold Chain',
  'Project Cargo',
  'Customs Documentation',
  'Consolidation',
  'FCL · LCL · Break-bulk',
];
