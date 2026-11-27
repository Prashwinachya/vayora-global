/**
 * VAYORA GLOBAL — database seed
 *
 * Creates the administrator account, the editable company profile and a
 * representative trade catalogue. Everything here can be edited or removed
 * from the admin dashboard.
 */
import bcrypt from 'bcryptjs';
import { Prisma } from '../generated/prisma/client.js';
import { env } from '../src/env.js';
import { createPrismaClient } from '../src/prisma-client.js';

const prisma = createPrismaClient();

const image = (prompt: string, size: 'landscape_4_3' | 'square_hd' | 'portrait_4_3' = 'landscape_4_3') =>
  `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=${size}`;

const PHOTO = {
  heroContainerShip: image(
    'cinematic aerial view of a massive container ship loaded with colourful containers crossing a calm ocean at golden hour, dramatic soft light, ultra realistic, wide angle, professional editorial photography, muted navy and warm gold tones',
    'landscape_4_3',
  ),
  heroPort: image(
    'aerial view of a large international container terminal at dusk, gantry cranes, neat rows of containers, long exposure ship trails, navy blue hour light with warm harbour lamps, cinematic, ultra realistic',
    'landscape_4_3',
  ),
  cargoPlane: image(
    'wide shot of a cargo freight aircraft being loaded at an international airport apron at sunrise, pallet loaders, ground crew, warm golden light, realistic documentary photography',
    'landscape_4_3',
  ),
  warehouse: image(
    'interior of an immaculate modern distribution warehouse, tall racking, palletised goods, forklift, polished concrete floor, soft daylight through roof windows, realistic industrial photography, neutral tones',
    'landscape_4_3',
  ),
  portCranes: image(
    'close up of ship to shore gantry cranes lifting a container from a vessel, industrial detail, overcast elegant light, deep blue and grey palette, realistic photography',
    'landscape_4_3',
  ),
  worldMapTrade: image(
    'abstract dark navy world map made of fine golden dotted trade routes connecting continents, elegant minimal luxury branding visual, no text, high detail',
    'landscape_4_3',
  ),
  inspection: image(
    'quality inspector in a warehouse checking packaged export goods on a pallet with a clipboard, clean modern facility, natural light, realistic corporate photography',
    'landscape_4_3',
  ),
  documents: image(
    'close up of international shipping documents, bill of lading and customs paperwork on an elegant dark desk with a fountain pen and soft lamp light, luxury corporate still life, no readable text',
    'landscape_4_3',
  ),
} as const;

interface SeedProduct {
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  origin: string;
  hsCode: string;
  unit: string;
  minOrderQty: string;
  packaging: string;
  incoterms: string;
  leadTime: string;
  featured?: boolean;
  imageUrl: string;
  gallery?: string[];
  specs: Array<{ label: string; value: string }>;
}

const categories: Array<{ name: string; description: string; icon: string; sortOrder: number }> = [
  {
    name: 'Agro Commodities',
    description: 'Grains, pulses, oilseeds and nuts sourced directly from producing regions.',
    icon: 'Wheat',
    sortOrder: 1,
  },
  {
    name: 'Spices & Herbs',
    description: 'Whole and ground spices cleaned, graded and packed to buyer specification.',
    icon: 'Leaf',
    sortOrder: 2,
  },
  {
    name: 'Textiles & Apparel',
    description: 'Yarn, greige fabric and finished home textiles from established mills.',
    icon: 'Shirt',
    sortOrder: 3,
  },
  {
    name: 'Seafood & Frozen',
    description: 'Cold-chain seafood and frozen produce shipped under maintained temperature.',
    icon: 'Fish',
    sortOrder: 4,
  },
  {
    name: 'Building Materials',
    description: 'Cement, tiles, steel and finishing materials for large construction programmes.',
    icon: 'Building2',
    sortOrder: 5,
  },
  {
    name: 'Industrial & Packaging',
    description: 'Paper, polymer films and packaging consumables for manufacturers and exporters.',
    icon: 'Package',
    sortOrder: 6,
  },
];

const products: SeedProduct[] = [
  {
    name: 'Basmati Rice — Long Grain',
    shortDescription: 'Extra-long grain aromatic rice, milled and colour-sorted for premium retail and catering packs.',
    description:
      'Fully milled extra-long grain aromatic rice supplied against buyer specification. Each consignment is cleaned, de-stoned, colour sorted and metal detected before packing. Available in bulk, jute, PP and retail-ready formats with private label support on request.',
    category: 'Agro Commodities',
    origin: 'South Asia',
    hsCode: '1006.30',
    unit: 'MT',
    minOrderQty: '1 x 20FT container',
    packaging: '25 kg / 50 kg PP, jute or retail packs',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '15–25 days from confirmed order',
    featured: true,
    imageUrl: PHOTO.heroContainerShip,
    gallery: [PHOTO.warehouse, PHOTO.inspection],
    specs: [
      { label: 'Average grain length', value: '8.20 mm and above' },
      { label: 'Broken grains', value: '2% max' },
      { label: 'Moisture', value: '13% max' },
      { label: 'Foreign matter', value: '0.1% max' },
      { label: 'Sortex', value: '100% colour sorted' },
    ],
  },
  {
    name: 'Non-GMO Yellow Maize',
    shortDescription: 'Feed and food grade yellow maize, aflatoxin tested and weight verified at load port.',
    description:
      'Sound, sweet and free-flowing yellow maize for feed milling and food processing. Every lot is accompanied by third-party inspection and weight certificates issued at the port of loading. Loading is available in bulk, in liner bags or bagged.',
    category: 'Agro Commodities',
    origin: 'East Africa',
    hsCode: '1005.90',
    unit: 'MT',
    minOrderQty: '12.5 MT',
    packaging: 'Bulk · liner bag · 50 kg PP',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '20–30 days from confirmed order',
    featured: true,
    imageUrl: PHOTO.warehouse,
    specs: [
      { label: 'Moisture', value: '14% max' },
      { label: 'Foreign matter', value: '2% max' },
      { label: 'Broken grains', value: '5% max' },
      { label: 'Aflatoxin', value: '20 ppb max' },
    ],
  },
  {
    name: 'Raw Cashew Nuts',
    shortDescription: 'Raw cashew nuts graded by count per kilogram, with nut count and out-turn declared per lot.',
    description:
      'Raw cashew nuts from West and East African origins, sorted and graded according to nut count per kilogram. Out-turn and defect tolerances are declared per lot and verified by independent surveyors before shipment.',
    category: 'Agro Commodities',
    origin: 'West Africa',
    hsCode: '0801.31',
    unit: 'MT',
    minOrderQty: '1 x 20FT container',
    packaging: '80 kg jute bags',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '20–35 days from confirmed order',
    imageUrl: PHOTO.inspection,
    specs: [
      { label: 'Nut count', value: '180–200 per kg' },
      { label: 'Out-turn', value: 'Declared per lot' },
      { label: 'Moisture', value: '8% max' },
      { label: 'Foreign matter', value: '1% max' },
    ],
  },
  {
    name: 'Whole Black Pepper',
    shortDescription: 'Sun-dried black pepper, steam sterilised on request and cleaned to export grade.',
    description:
      'Sun-dried whole black pepper with consistent density and a clean piperine profile, graded for retail and industrial use. Steam sterilisation, ETO and gamma treatments are available on buyer instruction.',
    category: 'Spices & Herbs',
    origin: 'South and Southeast Asia',
    hsCode: '0904.11',
    unit: 'MT',
    minOrderQty: '5 MT',
    packaging: '25 kg / 50 kg PP or jute',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '15–25 days from confirmed order',
    featured: true,
    imageUrl: image(
      'whole dried black peppercorns spilling from a small burlap sack onto a dark slate surface, luxury food styling, warm side light, high detail macro photography',
    ),
    gallery: [PHOTO.inspection],
    specs: [
      { label: 'Piperine', value: '3.5% min' },
      { label: 'Moisture', value: '12% max' },
      { label: 'Total ash', value: '7% max' },
      { label: 'Foreign matter', value: '0.5% max' },
    ],
  },
  {
    name: 'Dried Red Chilli',
    shortDescription: 'Stemless dried red chilli sorted by variety, colour and heat level.',
    description:
      'Whole dried red chilli supplied stemless and hand sorted by variety. Colour value, ASTA colour and heat range are declared per lot so buyers can match their finished product profile.',
    category: 'Spices & Herbs',
    origin: 'South Asia',
    hsCode: '0904.21',
    unit: 'MT',
    minOrderQty: '5 MT',
    packaging: '20 kg / 25 kg cartons',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '15–25 days from confirmed order',
    imageUrl: image(
      'dried whole red chillies arranged in a shallow dark ceramic bowl, deep crimson tones, dramatic warm lighting, luxury culinary photography, high detail',
    ),
    specs: [
      { label: 'Colour (ASTA)', value: 'Declared per lot' },
      { label: 'Moisture', value: '11% max' },
      { label: 'Stem', value: 'Stemless' },
      { label: 'Foreign matter', value: '1% max' },
    ],
  },
  {
    name: 'Turmeric Fingers',
    shortDescription: 'Polished turmeric fingers with declared curcumin content for food and pharma use.',
    description:
      'Boiled, dried and polished turmeric fingers. Curcumin content is declared per lot to support food, nutraceutical and cosmetic applications. Available whole or as ground powder on request.',
    category: 'Spices & Herbs',
    origin: 'South Asia',
    hsCode: '0910.30',
    unit: 'MT',
    minOrderQty: '5 MT',
    packaging: '25 kg / 50 kg PP or jute',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '15–25 days from confirmed order',
    imageUrl: image(
      'whole dried turmeric fingers and golden turmeric powder on a rustic dark stone surface, warm gold tones, luxury spice photography, high detail',
    ),
    specs: [
      { label: 'Curcumin', value: 'Determined per lot' },
      { label: 'Moisture', value: '10% max' },
      { label: 'Total ash', value: '7% max' },
      { label: 'Flexibility', value: 'Firm' },
    ],
  },
  {
    name: 'Cotton Yarn Ne 30/1',
    shortDescription: 'Combed compact ring-spun cotton yarn for knitting and weaving programmes.',
    description:
      'Combed compact cotton yarn spun to Ne 30/1 for knitting, weaving and towel programmes. Consistent count strength product and low imperfection levels are supported by mill test reports issued with each consignment.',
    category: 'Textiles & Apparel',
    origin: 'South Asia',
    hsCode: '5205.23',
    unit: 'MT',
    minOrderQty: '5 MT',
    packaging: 'Paper cones in cartons or pallets',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '20–30 days from confirmed order',
    imageUrl: image(
      'neat rows of white cotton yarn cones in a bright textile mill, clean industrial photography, soft diffused light, shallow depth of field',
    ),
    specs: [
      { label: 'Count', value: 'Ne 30/1 combed compact' },
      { label: 'CSP', value: 'Declared per lot' },
      { label: 'IPI', value: 'Per Uster statistical report' },
      { label: 'Contamination', value: 'Contamination controlled' },
    ],
  },
  {
    name: 'Terry Towels — Home Textiles',
    shortDescription: 'Ring-spun terry towels in bath, hand and face sizes with custom branding.',
    description:
      'Ring-spun terry towels produced in bath, hand, face and bath-sheet sizes. GSM, dobby borders, jacquard and embroidery detailing are made to buyer specification with private label and retail packaging support.',
    category: 'Textiles & Apparel',
    origin: 'South Asia',
    hsCode: '6302.60',
    unit: 'PCS',
    minOrderQty: '5,000 pieces per size',
    packaging: 'Poly bag, bale or retail carton',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '30–45 days from confirmed order',
    imageUrl: image(
      'luxuriously folded neutral ivory and beige terry towels stacked on a clean surface in a bright studio, premium home textile product photography, soft shadows',
    ),
    specs: [
      { label: 'Fabric', value: '100% cotton ring-spun terry' },
      { label: 'GSM range', value: '400–700 GSM' },
      { label: 'Sizes', value: 'Bath · hand · face · bath sheet' },
      { label: 'Branding', value: 'Woven label · embroidery' },
    ],
  },
  {
    name: 'Frozen Shrimp — HLSO',
    shortDescription: 'Headless shell-on shrimp, individually quick frozen and temperature monitored end to end.',
    description:
      'Headless shell-on shrimp individually quick frozen at source and held under maintained cold chain from processing plant to destination. Available in a range of count sizes with buyer-specified glaze and packing.',
    category: 'Seafood & Frozen',
    origin: 'South and Southeast Asia',
    hsCode: '0306.17',
    unit: 'MT',
    minOrderQty: '1 x 40FT reefer',
    packaging: '1 kg / 2 kg IQF bags in master cartons',
    incoterms: 'CFR · CIF',
    leadTime: '25–40 days from confirmed order',
    featured: true,
    imageUrl: image(
      'fresh raw shrimp on crushed ice in a stainless steel tray, clean cold blue-white lighting, premium seafood product photography, high detail',
    ),
    specs: [
      { label: 'Form', value: 'Headless shell-on (HLSO)' },
      { label: 'Freezing', value: 'IQF' },
      { label: 'Glaze', value: 'Buyer specified' },
      { label: 'Cold chain', value: 'Data logged end to end' },
    ],
  },
  {
    name: 'Frozen Mackerel',
    shortDescription: 'Sea-frozen mackerel in graded size bands for wholesale and processing markets.',
    description:
      'Sea-frozen mackerel graded into size bands and packed for wholesale and processing buyers. Catch documentation and cold-chain records accompany every consignment.',
    category: 'Seafood & Frozen',
    origin: 'Atlantic and Indian Ocean',
    hsCode: '0303.54',
    unit: 'MT',
    minOrderQty: '1 x 40FT reefer',
    packaging: '10 kg / 20 kg master cartons',
    incoterms: 'CFR · CIF',
    leadTime: '25–40 days from confirmed order',
    imageUrl: image(
      'frozen whole mackerel fish arranged in neat rows on ice in a cold storage facility, cool blue lighting, realistic industrial seafood photography',
    ),
    specs: [
      { label: 'Size bands', value: 'Graded per buyer request' },
      { label: 'Freezing', value: 'Sea frozen / land frozen' },
      { label: 'Glazing', value: 'Available on request' },
      { label: 'Storage', value: '−18 °C and below' },
    ],
  },
  {
    name: 'Portland Cement 42.5',
    shortDescription: 'OPC 42.5 N bagged cement for structural and general construction programmes.',
    description:
      'Ordinary Portland Cement 42.5 N supplied in 50 kg bags on pallets or as break-bulk. Mill test certificates are issued for each production lot and matched to the shipment manifest.',
    category: 'Building Materials',
    origin: 'Middle East and Asia',
    hsCode: '2523.29',
    unit: 'MT',
    minOrderQty: '500 MT',
    packaging: '50 kg bags · jumbo bags · bulk',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '20–35 days from confirmed order',
    imageUrl: image(
      'stacked grey cement bags on pallets inside a large industrial warehouse, neutral concrete tones, clean realistic industrial photography',
    ),
    specs: [
      { label: 'Grade', value: 'OPC 42.5 N' },
      { label: 'Setting time', value: 'Per applicable standard' },
      { label: 'Bag', value: '50 kg with palletising option' },
      { label: 'Certificates', value: 'Mill test certificate per lot' },
    ],
  },
  {
    name: 'Ceramic Floor Tiles',
    shortDescription: 'Porcelain and ceramic floor tiles in standard and large-format sizes.',
    description:
      'Glazed porcelain and ceramic floor tiles supplied in standard and large formats with matching wall tile ranges. Shade lots are pre-sorted and packed to minimise variation on site.',
    category: 'Building Materials',
    origin: 'Asia',
    hsCode: '6907.21',
    unit: 'SQM',
    minOrderQty: '1 x 40FT container',
    packaging: 'Cartons on export pallets',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '25–40 days from confirmed order',
    imageUrl: image(
      'elegant large format porcelain floor tiles in warm ivory and stone tones displayed in a bright minimalist showroom, architectural interior photography',
    ),
    specs: [
      { label: 'Formats', value: 'Standard · large format' },
      { label: 'Finish', value: 'Matt · polished · structured' },
      { label: 'Shade sorting', value: 'Pre-sorted per lot' },
      { label: 'Packing', value: 'Export cartons on pallets' },
    ],
  },
  {
    name: 'Corrugated Kraft Cartons',
    shortDescription: 'Printed corrugated cartons produced to specification for export packing lines.',
    description:
      'Corrugated kraft cartons manufactured to buyer drawings and burst or edge-crush requirements, with flexographic printing up to multi-colour artwork. Board grades and flute profiles are selected against the packing and stacking conditions.',
    category: 'Industrial & Packaging',
    origin: 'Asia',
    hsCode: '4819.10',
    unit: 'PCS',
    minOrderQty: '10,000 pieces',
    packaging: 'Bundled on pallets',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '20–35 days from confirmed order',
    imageUrl: image(
      'stacks of plain brown corrugated cardboard boxes in a clean packaging factory, industrial photography, warm neutral light, shallow depth of field',
    ),
    specs: [
      { label: 'Flute', value: 'B · C · BC · E profiles' },
      { label: 'Board grade', value: 'Selected against packing requirement' },
      { label: 'Printing', value: 'Flexo up to multi-colour' },
      { label: 'Supply form', value: 'Flat packed or pre-glued' },
    ],
  },
  {
    name: 'LDPE Packaging Film',
    shortDescription: 'Low-density polyethylene film rolls for industrial and food-contact packing lines.',
    description:
      'Blown LDPE film supplied in rolls or converted into bags against buyer drawings. Thickness, width, treatment levels and slip properties are produced to specification with pouch, liner and sheeting options.',
    category: 'Industrial & Packaging',
    origin: 'Asia',
    hsCode: '3920.10',
    unit: 'MT',
    minOrderQty: '5 MT',
    packaging: 'Rolls on pallets or cartons',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '20–35 days from confirmed order',
    imageUrl: image(
      'large rolls of transparent polythene packaging film lined up in a modern factory, clean industrial photography, soft neutral lighting',
    ),
    specs: [
      { label: 'Thickness', value: 'Produced to specification' },
      { label: 'Width', value: 'Made to order' },
      { label: 'Treatment', value: 'Corona treated on request' },
      { label: 'Format', value: 'Rolls · liners · sheeting · bags' },
    ],
  },
  {
    name: 'Kraft Paper Rolls',
    shortDescription: 'Virgin and recycled kraft paper rolls for packaging and converting lines.',
    description:
      'Kraft paper supplied as jumbo reels or converted sheets for bag, carton and wrapping applications. GSM, bursting strength and reel width are agreed per order and verified at load port.',
    category: 'Industrial & Packaging',
    origin: 'Asia and Europe',
    hsCode: '4804.11',
    unit: 'MT',
    minOrderQty: '20 MT',
    packaging: 'Jumbo reels or sheets',
    incoterms: 'FOB · CFR · CIF',
    leadTime: '25–40 days from confirmed order',
    imageUrl: image(
      'huge paper reels stored in a paper mill warehouse, warm golden kraft tones, industrial documentary photography, clean composition',
    ),
    specs: [
      { label: 'GSM range', value: 'Agreed per order' },
      { label: 'Grade', value: 'Virgin · recycled' },
      { label: 'Reel width', value: 'Made to order' },
      { label: 'Bursting strength', value: 'Verified at load port' },
    ],
  },
];

async function main() {
  /* ---------------------------------------------------------------- Admin */
  const adminEmail = env.ADMIN_EMAIL?.toLowerCase();
  const adminPassword = env.ADMIN_PASSWORD;
  const adminName = env.ADMIN_NAME ?? 'Vayora Administrator';
  if (!adminEmail || !adminPassword || adminPassword.length < 10) {
    throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 10 characters before seeding.');
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { name: adminName, passwordHash },
    create: { email: adminEmail, name: adminName, passwordHash, role: 'admin' },
  });

  console.log(`✔  Administrator ready → ${adminEmail}`);

  /* ----------------------------------------------------------- Categories */
  const categoryIds = new Map<string, string>();
  for (const category of categories) {
    const slug = category.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const record = await prisma.category.upsert({
      where: { slug },
      update: {
        name: category.name,
        description: category.description,
        icon: category.icon,
        sortOrder: category.sortOrder,
      },
      create: {
        name: category.name,
        slug,
        description: category.description,
        icon: category.icon,
        sortOrder: category.sortOrder,
      },
    });
    categoryIds.set(category.name, record.id);
  }
  console.log(`✔  ${categories.length} categories ready`);

  /* ------------------------------------------------------------- Products */
  for (const product of products) {
    const slug = product.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const data = {
      name: product.name,
      slug,
      shortDescription: product.shortDescription,
      description: product.description,
      categoryId: categoryIds.get(product.category) ?? null,
      origin: product.origin,
      hsCode: product.hsCode,
      unit: product.unit,
      minOrderQty: product.minOrderQty,
      packaging: product.packaging,
      incoterms: product.incoterms,
      leadTime: product.leadTime,
      imageUrl: product.imageUrl,
      gallery: product.gallery ?? [],
      specs: product.specs as unknown as Prisma.InputJsonValue,
      featured: product.featured ?? false,
      status: 'ACTIVE' as const,
    };

    await prisma.product.upsert({
      where: { slug },
      update: data,
      create: data,
    });
  }
  console.log(`✔  ${products.length} catalogue products ready`);

  /* ------------------------------------------------------------- Settings */
  const settings = {
    companyName: 'VAYORA GLOBAL',
    tagline: 'Beyond Borders. Beyond Business.',
    intro:
      'An international trading house connecting producers, manufacturers and buyers across continents through disciplined sourcing, transparent documentation and dependable logistics.',
    aboutText: [
      'VAYORA GLOBAL is an international import and export business built around a simple conviction: cross-border trade should feel as predictable as a domestic order.',
      'We work at the intersection of sourcing, compliance and logistics. Our team identifies capable producers, verifies what is being bought, and moves goods across oceans and borders with the paperwork, inspection and cold-chain or heavy-cargo handling that each consignment demands.',
      'Every mandate starts with a conversation about specification, volume, destination and timeline — and continues through loading, documentation and delivery. Buyers receive one accountable point of contact from first enquiry to landed cargo; suppliers receive a predictable order pipeline and clear commercial terms.',
    ].join('\n\n'),
    mission:
      'To make international trade straightforward and dependable — sourcing the right goods at the right specification, and delivering them across borders with complete transparency at every stage.',
    vision:
      'To be the trading partner that businesses across continents rely on first: recognised for precision in sourcing, clarity in documentation and consistency in delivery.',
    values: [
      {
        title: 'Precision',
        description:
          'Specifications, tolerances and terms are agreed in writing before anything moves. What is loaded is what was ordered.',
        icon: 'Target',
      },
      {
        title: 'Transparency',
        description:
          'Buyers and suppliers see the same documents, the same timelines and the same costs. No hidden margins, no surprises at discharge.',
        icon: 'Eye',
      },
      {
        title: 'Reliability',
        description:
          'Committed loading windows and proactive updates. When a route shifts, our clients hear it from us first — with a plan attached.',
        icon: 'ShieldCheck',
      },
      {
        title: 'Partnership',
        description:
          'We build repeat trade lanes, not one-off transactions. Long-term relationships make pricing, quality and lead times better for everyone.',
        icon: 'Handshake',
      },
    ],
    email: 'enquiries@vayoraglobal.com',
    phone: '',
    whatsapp: '',
    addressLine: '',
    city: '',
    country: '',
    postalCode: '',
    socials: [],
    capabilities: [
      { label: 'Sourcing model', value: 'Direct from producers & mills', note: 'Factory-level relationships' },
      { label: 'Shipping modes', value: 'Sea · Air · Road & Rail', note: 'FCL, LCL, break-bulk, reefer' },
      { label: 'Trade terms', value: 'FOB · CFR · CIF · DAP', note: 'Incoterms 2020' },
      { label: 'Documentation', value: 'Full set prepared & verified', note: 'B/L, invoice, packing list, COO' },
      { label: 'Quality control', value: 'Pre-shipment inspection', note: 'Third-party surveyors on request' },
      { label: 'Cold chain', value: 'Temperature-controlled cargo', note: 'Reefer & data-logged shipments' },
    ],
  };

  await prisma.siteSetting.upsert({
    where: { id: 'singleton' },
    update: {
      ...settings,
      values: settings.values as unknown as Prisma.InputJsonValue,
      socials: settings.socials as unknown as Prisma.InputJsonValue,
      capabilities: settings.capabilities as unknown as Prisma.InputJsonValue,
    },
    create: {
      id: 'singleton',
      ...settings,
      values: settings.values as unknown as Prisma.InputJsonValue,
      socials: settings.socials as unknown as Prisma.InputJsonValue,
      capabilities: settings.capabilities as unknown as Prisma.InputJsonValue,
    },
  });
  console.log('✔  Company profile ready (edit it in Admin → Settings)');

  console.log('\n  Seed complete.\n');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
