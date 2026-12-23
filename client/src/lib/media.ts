/**
 * Brand photography bundled with the frontend so images work independently
 * of third-party image-generation services.
 */
export const PHOTO = {
  heroShip: '/images/container-ship-teal.jpg',
  heroPort: '/images/container-port.jpg',
  heroPlane: '/images/cargo-plane.jpg',
  heroWarehouse: '/images/warehouse.jpg',
  cargoShipDeck: '/images/container-ship.jpg',
  portCranesDetail: '/images/container-port.jpg',
  cargoPlaneLoading: '/images/cargo-plane.jpg',
  warehouseRows: '/images/warehouse.jpg',
  warehouseTeam: '/images/warehouse.jpg',
  qualityInspection: '/images/warehouse.jpg',
  tradeDocuments: '/images/trade-documents.jpg',
  worldTradeRoutes: '/images/container-port.jpg',
  globeGold: '/images/container-port.jpg',
  handshakeTrade: '/images/trade-documents.jpg',
  roadFreight: '/images/warehouse.jpg',
  reeferContainer: '/images/warehouse.jpg',
  containerYard: '/images/container-yard.jpg',
  bulkVessel: '/images/container-ship.jpg',
  cargoAircraftNight: '/images/cargo-plane.jpg',
  portAtNight: '/images/container-ship-night.jpg',
  tradeMeeting: '/images/trade-documents.jpg',
  textileMill: '/images/textile-mill.jpg',
} as const;

export function resolveImageSource(src: string | null | undefined): string | null | undefined {
  if (!src?.startsWith('https://coresg-normal.trae.ai/')) return src;

  const prompt = new URL(src).searchParams.get('prompt')?.toLowerCase() ?? '';

  if (/spice|pepper|chilli|turmeric/.test(prompt)) return '/images/spices.jpg';
  if (/textile|cotton|yarn|towel/.test(prompt)) return PHOTO.textileMill;
  if (/seafood|shrimp|fish|mackerel/.test(prompt)) return '/images/seafood.jpg';
  if (/document|paperwork|bill of lading|customs/.test(prompt)) return PHOTO.tradeDocuments;
  if (/aircraft|air freight|cargo plane/.test(prompt)) return PHOTO.heroPlane;
  if (/ship|port|container|vessel|crane|ocean|route|globe/.test(prompt)) return PHOTO.heroPort;

  return PHOTO.heroWarehouse;
}

/** Optional cinematic backdrop film. Drop a licensed mp4 here to enable video. */
export const HERO_VIDEO_SRC = '';
