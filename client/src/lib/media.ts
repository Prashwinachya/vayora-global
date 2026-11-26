/**
 * Brand photography.
 *
 * All visuals are generated from descriptive prompts of real-world trade,
 * logistics and industrial subjects — no stock people or fabricated premises.
 */
type ImageSize = 'landscape_4_3' | 'landscape_16_9' | 'portrait_4_3' | 'portrait_16_9' | 'square' | 'square_hd';

export const img = (prompt: string, size: ImageSize = 'landscape_4_3') =>
  `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=${size}`;

export const PHOTO = {
  heroShip: img(
    'cinematic aerial view of a massive container ship loaded with colourful stacked containers crossing a calm deep ocean at golden hour, long wake trail behind the vessel, dramatic warm rim light, muted navy and champagne gold palette, ultra realistic editorial photography',
    'landscape_16_9',
  ),
  heroPort: img(
    'aerial view of a vast international container terminal at blue hour, gantry cranes in neat rows, ordered stacks of containers, warm harbour lights reflecting on wet quay, cinematic long exposure, deep navy tones with gold highlights, ultra realistic',
    'landscape_16_9',
  ),
  heroPlane: img(
    'wide cinematic shot of a large cargo freight aircraft on an international airport apron at sunrise being loaded with pallets, ground handling equipment, warm golden light haze, realistic documentary photography',
    'landscape_16_9',
  ),
  heroWarehouse: img(
    'immaculate modern distribution warehouse interior, very tall racking filled with palletised export goods, forklift, polished concrete floor, soft daylight through roof skylights, deep depth, realistic industrial photography',
    'landscape_16_9',
  ),
  cargoShipDeck: img(
    'low angle view along the deck of a container vessel stacked high with containers, steel structure, dramatic overcast sky, deep navy and grey palette, realistic maritime photography',
    'landscape_4_3',
  ),
  portCranesDetail: img(
    'close up detail of ship to shore gantry cranes lifting a shipping container, industrial mechanisms and cables, elegant soft overcast light, deep blue and steel grey palette, realistic photography',
    'landscape_4_3',
  ),
  cargoPlaneLoading: img(
    'cargo aircraft nose loading door open with palletised freight being loaded by a high loader, airport apron, clean daylight, realistic air freight operations photography',
    'landscape_4_3',
  ),
  warehouseRows: img(
    'long symmetrical aisle of a modern logistics warehouse with high pallet racking, palletised cartons, bright LED lighting, strong perspective vanishing point, realistic industrial photography, cool neutral tones',
    'landscape_4_3',
  ),
  warehouseTeam: img(
    'warehouse professionals in high visibility vests inspecting palletised export goods with a tablet computer in a clean modern facility, natural daylight, realistic corporate documentary photography',
    'landscape_4_3',
  ),
  qualityInspection: img(
    'quality control inspector examining packaged export goods on a pallet with a clipboard in a bright clean warehouse, natural light, realistic corporate photography, neutral palette',
    'landscape_4_3',
  ),
  tradeDocuments: img(
    'close up of international shipping and customs documents spread on an elegant dark walnut desk with a fountain pen, a magnifier and a brass scale, soft warm lamp light, luxury corporate still life, no readable text',
    'landscape_4_3',
  ),
  worldTradeRoutes: img(
    'abstract dark midnight navy world map composed of thousands of fine champagne gold dots with elegant curved gold trade routes arcing between continents, minimal luxury branding visual, no text, ultra high detail',
    'landscape_16_9',
  ),
  globeGold: img(
    'elegant dark navy globe with thin gold latitude lines and small gold waypoint markers, isolated on a deep midnight navy background, luxury minimal brand visual, no text, high detail',
    'square_hd',
  ),
  handshakeTrade: img(
    'two business professionals in tailored suits shaking hands in a bright modern office with a harbour visible through floor to ceiling windows, natural light, realistic corporate photography, navy and ivory palette',
    'landscape_4_3',
  ),
  roadFreight: img(
    'fleet of clean white semi trucks parked in a row at a logistics distribution centre at dawn, long shadows, warm low sun, realistic transport photography, neutral palette',
    'landscape_4_3',
  ),
  reeferContainer: img(
    'refrigerated reefer shipping containers stacked at a cold chain terminal with frost vapour in the air, cool blue and teal light, industrial realism, high detail photography',
    'landscape_4_3',
  ),
  bulkVessel: img(
    'large bulk carrier vessel being loaded with dry bulk cargo by ship loaders at a busy port terminal, dust and golden backlight, dramatic realistic maritime photography',
    'landscape_4_3',
  ),
  cargoAircraftNight: img(
    'cargo freight aircraft taking off at night from an illuminated runway, landing lights and long exposure light trails, deep navy sky, cinematic realistic aviation photography',
    'landscape_16_9',
  ),
  portAtNight: img(
    'busy international port at night, illuminated gantry cranes and stacked containers, reflections on water, long exposure ship light trails, cinematic deep navy and amber palette, realistic',
    'landscape_16_9',
  ),
  tradeMeeting: img(
    'professional business meeting around a large table with documents, laptop and world map on the wall, modern minimal office, soft natural light, realistic corporate photography, navy and ivory tones',
    'landscape_4_3',
  ),
  textileMill: img(
    'neat rows of white cotton yarn cones inside a bright modern textile mill, clean industrial photography, soft diffused daylight, shallow depth of field',
    'landscape_4_3',
  ),
} as const;

/** Optional cinematic backdrop film. Drop a licensed mp4 here to enable video. */
export const HERO_VIDEO_SRC = '';
