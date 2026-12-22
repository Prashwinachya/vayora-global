import { Vector2 } from 'three';
import type { PbrMaps } from '../../lib/procedural';

/**
 * Small helpers that turn a procedural PBR map set into `meshStandardMaterial`
 * props. Sharing cached `Vector2` instances keeps allocations out of the render
 * loop without introducing any module-level mutation of texture state.
 */

const NORMAL_CACHE = new Map<number, Vector2>();

function normalAt(scale: number): Vector2 {
  let vector = NORMAL_CACHE.get(scale);
  if (!vector) {
    vector = new Vector2(scale, scale);
    NORMAL_CACHE.set(scale, vector);
  }
  return vector;
}

export interface PbrProps {
  map: PbrMaps['map'];
  normalMap: PbrMaps['normalMap'];
  roughnessMap: PbrMaps['roughnessMap'];
  normalScale: Vector2;
}

/** Spreads a procedural map set onto a `<meshStandardMaterial>`. */
export function pbr(maps: PbrMaps, normalScale = 0.6): PbrProps {
  return {
    map: maps.map,
    normalMap: maps.normalMap,
    roughnessMap: maps.roughnessMap,
    normalScale: normalAt(normalScale),
  };
}
