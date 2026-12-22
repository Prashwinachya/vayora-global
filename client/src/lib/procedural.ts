import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';

/**
 * 100% procedural PBR texture engine.
 *
 * Every surface in the export experience is painted into an offscreen canvas at
 * runtime — there is no image, HDRI or model file anywhere in this feature, so
 * nothing can ever 404. Each surface produces a diffuse colour map, a
 * Sobel-derived tangent-space normal map and a roughness map.
 */

const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ *
 * Deterministic noise
 * ------------------------------------------------------------------ */

function hash2(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iy | 0, 668265263) ^ Math.imul(seed | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Smooth value noise on an integer lattice that wraps every `period` cells. */
function noise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y0 = ((yi % period) + period) % period;
  const y1 = (y0 + 1) % period;
  const a = hash2(x0, y0, seed);
  const b = hash2(x1, y0, seed);
  const c = hash2(x0, y1, seed);
  const d = hash2(x1, y1, seed);
  const top = a + (b - a) * u;
  const bottom = c + (d - c) * u;
  return top + (bottom - top) * v;
}

/**
 * Bakes tiled fractal noise into a small float field. Sampling this field per
 * texel is far cheaper than evaluating the noise basis a million times.
 */
function field(res: number, freq: number, octaves: number, seed: number): Float32Array {
  const out = new Float32Array(res * res);
  for (let y = 0; y < res; y++) {
    for (let x = 0; x < res; x++) {
      let sum = 0;
      let amplitude = 0.5;
      let norm = 0;
      let f = freq;
      for (let o = 0; o < octaves; o++) {
        sum += amplitude * noise((x / res) * f, (y / res) * f, f, seed + o * 131);
        norm += amplitude;
        amplitude *= 0.5;
        f *= 2;
      }
      out[y * res + x] = sum / norm;
    }
  }
  return out;
}

/**
 * Tileable bilinear lookup. `stretchX`/`stretchY` repeat the pattern inside the
 * surface, which is how grain directions (long fibres, brushed streaks, ribs)
 * are produced without extra fields.
 */
function sample(f: Float32Array, res: number, u: number, v: number, stretchX = 1, stretchY = 1): number {
  const x = u * stretchX * res;
  const y = v * stretchY * res;
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const xa = ((xi % res) + res) % res;
  const ya = ((yi % res) + res) % res;
  const xb = (xa + 1) % res;
  const yb = (ya + 1) % res;
  const a = f[ya * res + xa];
  const b = f[ya * res + xb];
  const c = f[yb * res + xa];
  const d = f[yb * res + xb];
  const top = a + (b - a) * xf;
  const bottom = c + (d - c) * xf;
  return top + (bottom - top) * yf;
}

/* ------------------------------------------------------------------ *
 * Canvas plumbing
 * ------------------------------------------------------------------ */

export interface PbrMaps {
  map: Texture;
  normalMap: Texture;
  roughnessMap: Texture;
}

interface Layers {
  color: HTMLCanvasElement;
  height: Float32Array;
  rough: Float32Array;
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  return ctx;
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

type Painter = (
  index: number,
  u: number,
  v: number,
  rgb: Uint8ClampedArray,
  height: Float32Array,
  rough: Float32Array,
) => void;

function surface(size: number, paint: Painter): Layers {
  const color = createCanvas(size, size);
  const ctx = context2d(color);
  const image = ctx.createImageData(size, size);
  const rgb = image.data;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);

  let index = 0;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++, index++) {
      const p = index * 4;
      rgb[p] = 128;
      rgb[p + 1] = 128;
      rgb[p + 2] = 128;
      rgb[p + 3] = 255;
      paint(index, x / size, v, rgb, height, rough);
    }
  }

  ctx.putImageData(image, 0, 0);
  return { color, height, rough };
}

/** Sobel-style tangent-space normal map derived from the height field. */
function normalCanvas(height: Float32Array, size: number, strength: number): HTMLCanvasElement {
  const canvas = createCanvas(size, size);
  const ctx = context2d(canvas);
  const image = ctx.createImageData(size, size);
  const data = image.data;

  for (let y = 0; y < size; y++) {
    const yUp = (y + size - 1) % size;
    const yDown = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xLeft = (x + size - 1) % size;
      const xRight = (x + 1) % size;
      const left = height[y * size + xLeft];
      const right = height[y * size + xRight];
      const up = height[yUp * size + x];
      const down = height[yDown * size + x];
      let nx = (left - right) * strength;
      let ny = (down - up) * strength;
      const length = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= length;
      ny /= length;
      const p = (y * size + x) * 4;
      data[p] = (nx * 0.5 + 0.5) * 255;
      data[p + 1] = (ny * 0.5 + 0.5) * 255;
      data[p + 2] = ((1 / length) * 0.5 + 0.5) * 255;
      data[p + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
}

function grayCanvas(values: Float32Array, size: number): HTMLCanvasElement {
  const canvas = createCanvas(size, size);
  const ctx = context2d(canvas);
  const image = ctx.createImageData(size, size);
  const data = image.data;

  for (let i = 0; i < values.length; i++) {
    const value = clamp01(values[i]) * 255;
    const p = i * 4;
    data[p] = value;
    data[p + 1] = value;
    data[p + 2] = value;
    data[p + 3] = 255;
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
}

function toTexture(canvas: HTMLCanvasElement, srgb: boolean, repeat: number): Texture {
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = 4;
  if (srgb) texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function toPbr(layers: Layers, size: number, repeat: number, strength: number): PbrMaps {
  return {
    map: toTexture(layers.color, true, repeat),
    normalMap: toTexture(normalCanvas(layers.height, size, strength), false, repeat),
    roughnessMap: toTexture(grayCanvas(layers.rough, size), false, repeat),
  };
}

/** Re-tiles a map set. Clones share the underlying canvas, so nothing is repainted. */
export function withRepeat(maps: PbrMaps, repeat: number): PbrMaps {
  const clone = (texture: Texture) => {
    const copy = texture.clone();
    copy.repeat.set(repeat, repeat);
    copy.needsUpdate = true;
    return copy;
  };
  return { map: clone(maps.map), normalMap: clone(maps.normalMap), roughnessMap: clone(maps.roughnessMap) };
}

/* ------------------------------------------------------------------ *
 * Surfaces
 * ------------------------------------------------------------------ */

/** Fibrous brown coir — the dehusked coconut's outer shell. */
function coirSurface(size: number): PbrMaps {
  const res = 256;
  const blotch = field(res, 4, 4, 7);
  const longFibre = field(res, 8, 3, 19);
  const grain = field(res, 32, 2, 31);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const b = sample(blotch, res, u, v);
    const fibre = sample(longFibre, res, u * 0.35, v * 6);
    const g = sample(grain, res, u, v);
    const relief = 0.6 + 0.4 * fibre;
    const t = clamp01(b * 0.5 + fibre * 0.32 + g * 0.18);
    const p = i * 4;
    rgb[p] = mix(52, 148, t) * (0.84 + 0.16 * relief);
    rgb[p + 1] = mix(31, 104, t) * (0.84 + 0.16 * relief);
    rgb[p + 2] = mix(17, 60, t) * (0.84 + 0.16 * relief);
    height[i] = clamp01(0.3 + fibre * 0.5 + g * 0.2);
    rough[i] = clamp01(0.95 - fibre * 0.32 - g * 0.08);
  });

  return toPbr(layers, size, 1, 2.6);
}

/** Fresh white coconut kernel — fine pores, faint sheen. */
function kernelSurface(size: number): PbrMaps {
  const res = 256;
  const mottle = field(res, 6, 3, 41);
  const pores = field(res, 44, 2, 53);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const m = sample(mottle, res, u, v);
    const p = sample(pores, res, u * 1.4, v * 1.4);
    const pit = Math.max(0, p - 0.56) * 2.2;
    const shade = 1 - pit * 0.22;
    const index = i * 4;
    rgb[index] = mix(226, 253, m) * shade;
    rgb[index + 1] = mix(222, 249, m) * shade;
    rgb[index + 2] = mix(210, 238, m) * shade;
    height[i] = clamp01(0.62 - pit * 0.55 + p * 0.22);
    rough[i] = clamp01(0.42 + pit * 0.2 + m * 0.08);
  });

  return toPbr(layers, size, 1, 2.2);
}

/** Dark, matte inner shell that sits between the coir and the kernel. */
function innerShellSurface(size: number): PbrMaps {
  const res = 256;
  const coarse = field(res, 5, 3, 61);
  const pores = field(res, 24, 2, 67);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const c = sample(coarse, res, u, v);
    const p = sample(pores, res, u * 1.8, v * 1.8);
    const pit = Math.max(0, p - 0.48) * 1.9;
    const index = i * 4;
    rgb[index] = mix(26, 78, c) * (1 - pit * 0.3);
    rgb[index + 1] = mix(17, 50, c) * (1 - pit * 0.3);
    rgb[index + 2] = mix(11, 31, c) * (1 - pit * 0.3);
    height[i] = clamp01(0.55 + c * 0.3 - pit * 0.5);
    rough[i] = clamp01(0.92 - c * 0.22);
  });

  return toPbr(layers, size, 1, 2.4);
}

/**
 * The split face of the nut, painted as concentric bands so the ring geometry
 * reads as coir → inner shell → kernel → cavity.
 */
function crossSectionSurface(size: number): PbrMaps {
  const res = 256;
  const jitter = field(res, 8, 3, 73);
  const pores = field(res, 40, 2, 79);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const dx = u - 0.5;
    const dy = v - 0.5;
    const radius = Math.sqrt(dx * dx + dy * dy) * 2;
    const wobble = (sample(jitter, res, u, v) - 0.5) * 0.03;
    const r = radius + wobble;
    const p = sample(pores, res, u * 2.4, v * 2.4);
    const index = i * 4;

    if (r > 0.955) {
      // Fibrous coir rim, compressed around the equator.
      const fibre = sample(jitter, res, u * 6, v * 6);
      rgb[index] = mix(56, 132, fibre);
      rgb[index + 1] = mix(34, 92, fibre);
      rgb[index + 2] = mix(18, 54, fibre);
      height[i] = 0.35 + fibre * 0.4;
      rough[i] = 0.94 - fibre * 0.24;
    } else if (r > 0.9) {
      // Inner shell band.
      rgb[index] = mix(30, 62, p);
      rgb[index + 1] = mix(19, 40, p);
      rgb[index + 2] = mix(12, 25, p);
      height[i] = 0.5 + p * 0.2;
      rough[i] = 0.86;
    } else if (r > 0.62) {
      // Kernel: white, pitted, with faint concentric growth rings.
      const ring = 0.5 + 0.5 * Math.sin(r * TAU * 16);
      const pit = Math.max(0, p - 0.6) * 2.4;
      const shade = (1 - pit * 0.2) * (0.96 + 0.04 * ring);
      rgb[index] = 244 * shade;
      rgb[index + 1] = 240 * shade;
      rgb[index + 2] = 228 * shade;
      height[i] = clamp01(0.58 - pit * 0.45 + ring * 0.08);
      rough[i] = clamp01(0.4 + pit * 0.22);
    } else {
      // Coconut water cavity.
      rgb[index] = 226;
      rgb[index + 1] = 232;
      rgb[index + 2] = 226;
      height[i] = 0.5;
      rough[i] = 0.24;
    }
  });

  return toPbr(layers, size, 1, 2.2);
}

/** Dark walnut crate timber, sawn into slats with visible seams. */
function timberSurface(size: number): PbrMaps {
  const res = 256;
  const grainField = field(res, 10, 3, 83);
  const blotch = field(res, 3, 3, 89);
  const planks = 4;
  const seam = 0.014;

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const plank = v * planks;
    const index = Math.floor(plank);
    const local = plank - index;
    const edge = Math.min(local, 1 - local);
    const isSeam = edge < seam;
    // Grain runs along the length of the board, so it is compressed in u.
    const grain = sample(grainField, res, u * 0.4, v * 7 + index * 2.9);
    const b = sample(blotch, res, u * 1.2, v * 1.2);
    const t = clamp01(grain * 0.62 + b * 0.38);
    const shade = isSeam ? 0.42 : 1;
    const p = i * 4;
    rgb[p] = mix(30, 92, t) * shade;
    rgb[p + 1] = mix(19, 62, t) * shade;
    rgb[p + 2] = mix(12, 40, t) * shade;
    height[i] = clamp01((isSeam ? 0.08 : 0.52) + grain * 0.3 + b * 0.12);
    rough[i] = clamp01((isSeam ? 0.86 : 0.46) - grain * 0.12);
  });

  return toPbr(layers, size, 1, 2.0);
}

/** Brushed gold — used for every bracket, trim ring and lid. */
function brassSurface(size: number): PbrMaps {
  const res = 256;
  const streakField = field(res, 4, 3, 97);
  const fine = field(res, 60, 2, 101);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const streak = sample(streakField, res, u * 0.22, v * 14);
    const spec = sample(fine, res, u * 2, v * 14);
    const t = clamp01(streak * 0.7 + spec * 0.3);
    const p = i * 4;
    rgb[p] = mix(146, 240, t);
    rgb[p + 1] = mix(112, 202, t);
    rgb[p + 2] = mix(54, 124, t);
    height[i] = clamp01(0.45 + streak * 0.3 + spec * 0.25);
    rough[i] = clamp01(0.15 + (1 - streak) * 0.32 + spec * 0.08);
  });

  return toPbr(layers, size, 1, 1.1);
}

/** Kraft corrugated carton board for the shipping box. */
function cartonSurface(size: number): PbrMaps {
  const res = 256;
  const mottle = field(res, 5, 3, 103);
  const fibre = field(res, 38, 2, 107);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const m = sample(mottle, res, u, v);
    const f = sample(fibre, res, u, v);
    const flute = 0.5 + 0.5 * Math.sin(u * TAU * 26);
    const t = clamp01(m * 0.75 + f * 0.25);
    const p = i * 4;
    rgb[p] = mix(148, 202, t);
    rgb[p + 1] = mix(114, 166, t);
    rgb[p + 2] = mix(76, 118, t);
    height[i] = clamp01(0.42 + m * 0.18 + flute * 0.28 + f * 0.08);
    rough[i] = clamp01(0.84 - m * 0.1);
  });

  return toPbr(layers, size, 1, 1.8);
}

/** Silvery vacuum-barrier film. */
function foilSurface(size: number): PbrMaps {
  const res = 256;
  const crinkle = field(res, 6, 3, 109);
  const fine = field(res, 44, 2, 113);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const c = sample(crinkle, res, u * 1.4, v * 1.4);
    const f = sample(fine, res, u, v);
    const t = clamp01(c * 0.72 + f * 0.28);
    const p = i * 4;
    rgb[p] = mix(160, 228, t);
    rgb[p + 1] = mix(166, 232, t);
    rgb[p + 2] = mix(176, 238, t);
    height[i] = clamp01(0.36 + c * 0.42 + f * 0.22);
    rough[i] = clamp01(0.2 + (1 - c) * 0.28 + f * 0.06);
  });

  return toPbr(layers, size, 1, 2.2);
}

/** Tellicherry black peppercorn — near-black, deeply wrinkled. */
function pepperSurface(size: number): PbrMaps {
  const res = 256;
  const wrinkle = field(res, 9, 4, 127);
  const dot = field(res, 30, 2, 131);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const base = sample(wrinkle, res, u * 1.3, v * 1.3);
    const vein = 1 - Math.abs(base - 0.5) * 2;
    const d = sample(dot, res, u, v);
    const t = clamp01(base * 0.55 + vein * 0.45);
    const p = i * 4;
    rgb[p] = mix(22, 74, t);
    rgb[p + 1] = mix(15, 50, t);
    rgb[p + 2] = mix(11, 36, t);
    height[i] = clamp01(0.28 + vein * 0.55 + d * 0.17);
    rough[i] = clamp01(0.74 - vein * 0.26);
  });

  return toPbr(layers, size, 1, 2.6);
}

/** Green cardamom pod — pale sage with strong vertical ribs. */
function cardamomSurface(size: number): PbrMaps {
  const res = 256;
  const wobble = field(res, 8, 3, 137);
  const speck = field(res, 44, 2, 139);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const rib = 0.5 + 0.5 * Math.cos(u * TAU * 6);
    const w = sample(wobble, res, u * 1.6, v * 0.55);
    const s = sample(speck, res, u, v);
    const shade = clamp01(0.36 + rib * 0.36 + (w - 0.5) * 0.34 + (s - 0.5) * 0.1);
    const p = i * 4;
    rgb[p] = mix(116, 194, shade);
    rgb[p + 1] = mix(152, 214, shade);
    rgb[p + 2] = mix(88, 152, shade);
    height[i] = clamp01(0.36 + rib * 0.44 + w * 0.2);
    rough[i] = clamp01(0.62 - rib * 0.14);
  });

  return toPbr(layers, size, 1, 2.2);
}

/** Turmeric finger — bright ochre with mottled root nodes. */
function turmericSurface(size: number): PbrMaps {
  const res = 256;
  const mottle = field(res, 6, 4, 149);
  const speck = field(res, 36, 2, 151);

  const layers = surface(size, (i, u, v, rgb, height, rough) => {
    const m = sample(mottle, res, u, v);
    const s = sample(speck, res, u * 1.6, v * 1.6);
    const node = 0.5 + 0.5 * Math.sin(v * TAU * 5 + m * 2);
    const t = clamp01(m * 0.7 + s * 0.3);
    const p = i * 4;
    rgb[p] = mix(172, 240, t);
    rgb[p + 1] = mix(104, 178, t);
    rgb[p + 2] = mix(26, 76, t);
    height[i] = clamp01(0.4 + m * 0.32 + node * 0.2 + s * 0.08);
    rough[i] = clamp01(0.68 - m * 0.14);
  });

  return toPbr(layers, size, 1, 2.4);
}

/* ------------------------------------------------------------------ *
 * Brand stencils — gold ink on a transparent ground
 * ------------------------------------------------------------------ */

export type StencilKind = 'brand' | 'grade' | 'pack';

const STENCIL_LAYOUT: Record<StencilKind, { primary: string; secondary: string }> = {
  brand: { primary: 'VAYORA GLOBAL', secondary: 'AGRICULTURAL EXPORTS · KARNATAKA, INDIA' },
  grade: { primary: 'W180 · W240 · W320', secondary: 'WHOLE CASHEW KERNELS' },
  pack: { primary: 'VACUUM SEALED', secondary: 'NITROGEN FLUSHED · 25 KG NET' },
};

function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  tracking: number,
): void {
  const chars = Array.from(text);
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + tracking * Math.max(0, chars.length - 1);
  let x = centerX - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((char, index) => {
    ctx.fillText(char, x, y);
    x += widths[index] + tracking;
  });
}

function stencilCanvas(kind: StencilKind): HTMLCanvasElement {
  const width = 1024;
  const height = 256;
  const canvas = createCanvas(width, height);
  const ctx = context2d(canvas);
  const layout = STENCIL_LAYOUT[kind];

  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, '#8E6C33');
  gradient.addColorStop(0.46, '#D4AF37');
  gradient.addColorStop(1, '#F0DC9A');
  ctx.fillStyle = gradient;

  ctx.font = '600 96px "Cormorant Garamond", Georgia, serif';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
  }
  drawTracked(ctx, layout.primary, width / 2, 124, 10);

  ctx.font = '500 30px Inter, ui-sans-serif, system-ui, sans-serif';
  drawTracked(ctx, layout.secondary, width / 2, 186, 8);

  // Registration marks, like a stencil cut on a shipping crate.
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, width - 92, height - 92);
  const tick = 26;
  const corners: Array<[number, number]> = [
    [46, 46],
    [width - 46, 46],
    [46, height - 46],
    [width - 46, height - 46],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx - tick, cy);
    ctx.lineTo(cx + tick, cy);
    ctx.moveTo(cx, cy - tick);
    ctx.lineTo(cx, cy + tick);
    ctx.stroke();
  });

  return canvas;
}

/* ------------------------------------------------------------------ *
 * Library assembly
 * ------------------------------------------------------------------ */

export interface TextureLibrary {
  coir: PbrMaps;
  kernel: PbrMaps;
  innerShell: PbrMaps;
  crossSection: PbrMaps;
  timber: PbrMaps;
  brass: PbrMaps;
  carton: PbrMaps;
  foil: PbrMaps;
  pepper: PbrMaps;
  cardamom: PbrMaps;
  turmeric: PbrMaps;
  stencilBrand: Texture;
  stencilGrade: Texture;
  stencilPack: Texture;
}

/** Human-readable labels reported by the preloader while the maps bake. */
export const TEXTURE_STEPS = [
  'Coconut fibre shell',
  'Coconut kernel',
  'Inner shell layer',
  'Cross-section rings',
  'Walnut crate timber',
  'Brushed gold trim',
  'Corrugated carton',
  'Vacuum barrier film',
  'Tellicherry pepper',
  'Green cardamom pod',
  'Turmeric root',
  'Export stencils',
] as const;

function yieldToPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      window.setTimeout(resolve, 0);
    });
  });
}

/**
 * Paints the full texture library, yielding to the browser between surfaces so
 * the percentage preloader keeps animating instead of locking the main thread.
 */
export async function buildTextureLibrary(onProgress?: (progress: number) => void): Promise<TextureLibrary> {
  const library = {} as TextureLibrary;

  const steps: Array<() => void> = [
    () => {
      library.coir = coirSurface(1024);
    },
    () => {
      library.kernel = kernelSurface(768);
    },
    () => {
      library.innerShell = innerShellSurface(512);
    },
    () => {
      library.crossSection = crossSectionSurface(1024);
    },
    () => {
      library.timber = timberSurface(768);
    },
    () => {
      library.brass = brassSurface(512);
    },
    () => {
      library.carton = cartonSurface(512);
    },
    () => {
      library.foil = foilSurface(512);
    },
    () => {
      library.pepper = pepperSurface(512);
    },
    () => {
      library.cardamom = cardamomSurface(512);
    },
    () => {
      library.turmeric = turmericSurface(512);
    },
    () => {
      library.stencilBrand = toTexture(stencilCanvas('brand'), true, 1);
      library.stencilGrade = toTexture(stencilCanvas('grade'), true, 1);
      library.stencilPack = toTexture(stencilCanvas('pack'), true, 1);
    },
  ];

  // The stencils are drawn with the brand typography, so wait for webfonts.
  try {
    await document.fonts?.ready;
  } catch {
    // Font loading is best-effort; the system serif fallback still renders.
  }

  onProgress?.(0);

  for (let index = 0; index < steps.length; index++) {
    await yieldToPaint();
    steps[index]();
    onProgress?.((index + 1) / steps.length);
  }

  return library;
}

/** Releases every GPU resource the library owns. */
export function disposeTextureLibrary(library: TextureLibrary): void {
  Object.values(library).forEach((entry) => {
    if (entry && typeof entry === 'object' && 'map' in entry) {
      const maps = entry as PbrMaps;
      maps.map.dispose();
      maps.normalMap.dispose();
      maps.roughnessMap.dispose();
    } else if (entry && typeof (entry as Texture).dispose === 'function') {
      (entry as Texture).dispose();
    }
  });
}
