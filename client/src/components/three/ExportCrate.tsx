import { useMemo, type MutableRefObject } from 'react';
import { DoubleSide, Vector2, type Group } from 'three';
import type { TextureLibrary } from '../../lib/procedural';

/** Dimensions of the hinged export crate, in world units. */
export const CRATE = {
  width: 2.1,
  depth: 2.1,
  height: 1.35,
  wall: 0.075,
  lidOverhang: 0.07,
  lidThickness: 0.11,
  bracket: 0.14,
  slatCount: 5,
  /** Angle the lid reaches at full open, in radians. */
  lidOpenAngle: -1.62,
} as const;

const NORMAL_SOFT = new Vector2(0.6, 0.6);

interface ExportCrateProps {
  textures: TextureLibrary;
  /** Driven every frame by the stage; rotates the hinged lid. */
  lidRef: MutableRefObject<Group | null>;
}

/**
 * Dark-walnut export crate with brushed-gold corner brackets, hinge hardware
 * and a stencilled lid. Everything is generated from the procedural library.
 */
export function ExportCrate({ textures, lidRef }: ExportCrateProps) {
  const half = CRATE.width / 2;
  const halfDepth = CRATE.depth / 2;
  const wall = CRATE.wall;

  const slats = useMemo(
    () => Array.from({ length: CRATE.slatCount }, (_, index) => index),
    [],
  );

  const brass = textures.brass;

  return (
    <group>
      {/* Crate floor */}
      <mesh position={[0, wall / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[CRATE.width, wall, CRATE.depth]} />
        <meshStandardMaterial
          map={textures.timber.map}
          normalMap={textures.timber.normalMap}
          roughnessMap={textures.timber.roughnessMap}
          normalScale={NORMAL_SOFT}
          roughness={1}
          metalness={0.05}
        />
      </mesh>

      {/* Four timber walls. Front and back carry brass reveal strips. */}
      {(
        [
          { key: 'front', position: [0, CRATE.height / 2, halfDepth - wall / 2], size: [CRATE.width, CRATE.height, wall] },
          { key: 'back', position: [0, CRATE.height / 2, -halfDepth + wall / 2], size: [CRATE.width, CRATE.height, wall] },
          { key: 'left', position: [-half + wall / 2, CRATE.height / 2, 0], size: [wall, CRATE.height, CRATE.depth - wall * 2] },
          { key: 'right', position: [half - wall / 2, CRATE.height / 2, 0], size: [wall, CRATE.height, CRATE.depth - wall * 2] },
        ] as Array<{ key: string; position: [number, number, number]; size: [number, number, number] }>
      ).map((panel) => (
        <mesh key={panel.key} position={panel.position} castShadow receiveShadow>
          <boxGeometry args={panel.size} />
          <meshStandardMaterial
            map={textures.timber.map}
            normalMap={textures.timber.normalMap}
            roughnessMap={textures.timber.roughnessMap}
            normalScale={NORMAL_SOFT}
            roughness={1}
            metalness={0.05}
          />
        </mesh>
      ))}

      {/* Vertical brass reveals on the visible walls */}
      {slats.map((index) => {
        const t = (index + 1) / (CRATE.slatCount + 1);
        const z = -halfDepth + CRATE.depth * t;
        return (
          <mesh key={`slat-${index}`} position={[0, CRATE.height / 2, z + wall * 0.4]}>
            <boxGeometry args={[CRATE.width * 0.86, 0.018, 0.012]} />
            <meshStandardMaterial
              map={brass.map}
              normalMap={brass.normalMap}
              roughnessMap={brass.roughnessMap}
              roughness={0.42}
              metalness={0.92}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Top rim band */}
      <mesh position={[0, CRATE.height - 0.022, 0]}>
        <boxGeometry args={[CRATE.width + 0.012, 0.044, CRATE.depth + 0.012]} />
        <meshStandardMaterial
          map={brass.map}
          normalMap={brass.normalMap}
          roughnessMap={brass.roughnessMap}
          roughness={0.34}
          metalness={0.95}
        />
      </mesh>

      {/* Brushed-gold corner brackets: a vertical angle at each corner plus a foot */}
      {[
        [-half, halfDepth],
        [half, halfDepth],
        [-half, -halfDepth],
        [half, -halfDepth],
      ].map(([x, z], index) => (
        <group key={`bracket-${index}`} position={[x, 0, z]}>
          <mesh position={[x > 0 ? -CRATE.bracket / 2 : CRATE.bracket / 2, CRATE.height / 2, 0]}>
            <boxGeometry args={[CRATE.bracket, CRATE.height, CRATE.bracket * 0.45]} />
            <meshStandardMaterial
              map={brass.map}
              normalMap={brass.normalMap}
              roughnessMap={brass.roughnessMap}
              roughness={0.3}
              metalness={0.96}
            />
          </mesh>
          <mesh position={[0, CRATE.height / 2, z > 0 ? -CRATE.bracket / 2 : CRATE.bracket / 2]}>
            <boxGeometry args={[CRATE.bracket * 0.45, CRATE.height, CRATE.bracket]} />
            <meshStandardMaterial
              map={brass.map}
              normalMap={brass.normalMap}
              roughnessMap={brass.roughnessMap}
              roughness={0.3}
              metalness={0.96}
            />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <boxGeometry args={[CRATE.bracket * 1.5, 0.07, CRATE.bracket * 1.5]} />
            <meshStandardMaterial
              map={brass.map}
              normalMap={brass.normalMap}
              roughnessMap={brass.roughnessMap}
              roughness={0.28}
              metalness={0.97}
            />
          </mesh>
        </group>
      ))}

      {/* Hinged lid, pivoting on the back rim */}
      <group ref={lidRef} position={[0, CRATE.height, -halfDepth]}>
        <mesh position={[0, CRATE.lidThickness / 2, halfDepth]} castShadow receiveShadow>
          <boxGeometry
            args={[CRATE.width + CRATE.lidOverhang * 2, CRATE.lidThickness, CRATE.depth + CRATE.lidOverhang * 2]}
          />
          <meshStandardMaterial
            map={textures.timber.map}
            normalMap={textures.timber.normalMap}
            roughnessMap={textures.timber.roughnessMap}
            normalScale={NORMAL_SOFT}
            roughness={1}
            metalness={0.05}
          />
        </mesh>

        {/* Brass frame inlay on the lid face */}
        <mesh position={[0, CRATE.lidThickness + 0.006, halfDepth]}>
          <boxGeometry args={[CRATE.width + CRATE.lidOverhang * 2 - 0.16, 0.012, CRATE.depth + CRATE.lidOverhang * 2 - 0.16]} />
          <meshStandardMaterial
            map={brass.map}
            normalMap={brass.normalMap}
            roughnessMap={brass.roughnessMap}
            roughness={0.36}
            metalness={0.94}
          />
        </mesh>

        {/* Stencilled branding, cut straight onto the lid */}
        <mesh
          position={[0, CRATE.lidThickness + 0.016, halfDepth]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[1.5, 0.375]} />
          <meshStandardMaterial
            map={textures.stencilBrand}
            transparent
            depthWrite={false}
            roughness={0.34}
            metalness={0.5}
            side={DoubleSide}
          />
        </mesh>

        {/* Hinge barrels */}
        {[-1, 1].map((sign) => (
          <mesh
            key={`hinge-${sign}`}
            position={[sign * (half - 0.22), 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.045, 0.045, 0.22, 20]} />
            <meshStandardMaterial
              map={brass.map}
              normalMap={brass.normalMap}
              roughnessMap={brass.roughnessMap}
              roughness={0.26}
              metalness={0.97}
            />
          </mesh>
        ))}

        {/* Front latch */}
        <mesh position={[0, CRATE.lidThickness + 0.01, halfDepth * 2 - 0.03]}>
          <boxGeometry args={[0.3, 0.05, 0.08]} />
          <meshStandardMaterial
            map={brass.map}
            normalMap={brass.normalMap}
            roughnessMap={brass.roughnessMap}
            roughness={0.24}
            metalness={0.98}
          />
        </mesh>
      </group>
    </group>
  );
}
