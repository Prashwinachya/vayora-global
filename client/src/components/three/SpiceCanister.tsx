import type { MutableRefObject } from 'react';
import { DoubleSide, type Group } from 'three';
import { PI, TAU } from './math';
import type { TextureLibrary } from '../../lib/procedural';
import { pbr } from './materials';

/** Layout of the spice export line, in world units. */
export const SPICE = {
  canisterRadius: 0.34,
  canisterHeight: 1.06,
  lidOpenLift: 0.5,
  podOpenGap: 0.3,
} as const;

interface SpiceProps {
  textures: TextureLibrary;
  /** Screw lid — unscrews and lifts on open. */
  lidRef: MutableRefObject<Group | null>;
  /** Macro cardamom pod halves. */
  podTopRef: MutableRefObject<Group | null>;
  podBottomRef: MutableRefObject<Group | null>;
}

const PEPPERCORN_COUNT = 7;

export function SpiceCanister({ textures, lidRef, podTopRef, podBottomRef }: SpiceProps) {
  const R = SPICE.canisterRadius;
  const H = SPICE.canisterHeight;

  const peppercorns = Array.from({ length: PEPPERCORN_COUNT }, (_, index) => {
    const t = index / PEPPERCORN_COUNT;
    const angle = t * TAU * 1.35;
    return {
      key: `corn-${index}`,
      position: [0.66 + Math.cos(angle) * 0.22, 0.06 + (index % 3) * 0.02, 0.3 + Math.sin(angle) * 0.22] as [
        number,
        number,
        number,
      ],
    };
  });

  return (
    <group>
      {/* Brushed-gold base plinth */}
      <mesh position={[-0.42, 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[R + 0.05, R + 0.07, 0.06, 48]} />
        <meshStandardMaterial {...pbr(textures.brass, 0.8)} roughness={0.32} metalness={0.95} />
      </mesh>

      {/* Glass canister body */}
      <mesh position={[-0.42, H / 2 + 0.06, 0]} castShadow>
        <cylinderGeometry args={[R, R, H, 56, 1, true]} />
        <meshPhysicalMaterial
          color="#bfe0d6"
          transparent
          opacity={0.2}
          roughness={0.05}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.04}
          ior={1.45}
          side={DoubleSide}
        />
      </mesh>

      {/* Vacuum-sealed spice fill inside the glass */}
      <mesh position={[-0.42, 0.36, 0]}>
        <cylinderGeometry args={[R - 0.035, R - 0.035, 0.6, 48]} />
        <meshStandardMaterial {...pbr(textures.pepper, 0.7)} roughness={0.82} metalness={0} />
      </mesh>
      <mesh position={[-0.42, 0.7, 0]}>
        <cylinderGeometry args={[R - 0.04, R - 0.04, 0.16, 48]} />
        <meshStandardMaterial {...pbr(textures.cardamom, 0.7)} roughness={0.66} metalness={0} />
      </mesh>

      {/* Gold export label sleeve */}
      <mesh position={[-0.42, 0.78, 0]}>
        <cylinderGeometry args={[R + 0.012, R + 0.012, 0.26, 56, 1, true]} />
        <meshStandardMaterial
          map={textures.stencilPack}
          transparent
          depthWrite={false}
          side={DoubleSide}
          roughness={0.4}
          metalness={0.55}
        />
      </mesh>

      {/* Gold neck collar */}
      <mesh position={[-0.42, H + 0.06, 0]}>
        <cylinderGeometry args={[R - 0.02, R - 0.02, 0.07, 48]} />
        <meshStandardMaterial {...pbr(textures.brass, 0.7)} roughness={0.26} metalness={0.96} />
      </mesh>

      {/* Screw lid — driven by the stage */}
      <group ref={lidRef} position={[-0.42, H + 0.12, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[R + 0.02, R + 0.02, 0.2, 56]} />
          <meshStandardMaterial {...pbr(textures.brass, 0.85)} roughness={0.24} metalness={0.97} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[R - 0.03, R + 0.02, 0.06, 56]} />
          <meshStandardMaterial {...pbr(textures.brass, 0.7)} roughness={0.3} metalness={0.95} />
        </mesh>
        {/* Knurl facets around the lid skirt */}
        {Array.from({ length: 18 }, (_, index) => {
          const angle = (index / 18) * TAU;
          return (
            <mesh key={`knurl-${index}`} position={[Math.cos(angle) * (R + 0.02), 0, Math.sin(angle) * (R + 0.02)]}>
              <boxGeometry args={[0.014, 0.17, 0.014]} />
              <meshStandardMaterial {...pbr(textures.brass, 0.6)} roughness={0.22} metalness={0.98} />
            </mesh>
          );
        })}
      </group>

      {/* Macro cardamom pod, split along its equator */}
      <group position={[0.62, 0, -0.06]}>
        <group ref={podBottomRef}>
          <mesh position={[0, 0.32, 0]} scale={[0.62, 1.12, 0.62]} castShadow receiveShadow>
            <sphereGeometry args={[0.3, 48, 28, 0, TAU, PI / 2, PI / 2]} />
            <meshStandardMaterial {...pbr(textures.cardamom, 1.1)} roughness={0.6} metalness={0} />
          </mesh>
        </group>
        <group ref={podTopRef}>
          <mesh position={[0, 0.32, 0]} scale={[0.62, 1.12, 0.62]} castShadow>
            <sphereGeometry args={[0.3, 48, 28, 0, TAU, 0, PI / 2]} />
            <meshStandardMaterial {...pbr(textures.cardamom, 1.1)} roughness={0.6} metalness={0} />
          </mesh>
          {/* Stem tip */}
          <mesh position={[0, 0.66, 0]} rotation={[0, 0, 0]}>
            <coneGeometry args={[0.035, 0.14, 16]} />
            <meshStandardMaterial {...pbr(textures.cardamom, 0.9)} roughness={0.62} metalness={0} />
          </mesh>
        </group>

        {/* Aromatic inner seeds, exposed when the pod opens */}
        {Array.from({ length: 7 }, (_, index) => {
          const angle = (index / 7) * TAU;
          return (
            <mesh key={`seed-${index}`} position={[Math.cos(angle) * 0.1, 0.32, Math.sin(angle) * 0.1]}>
              <sphereGeometry args={[0.045, 16, 12]} />
              <meshStandardMaterial {...pbr(textures.pepper, 0.7)} roughness={0.66} metalness={0} />
            </mesh>
          );
        })}
      </group>

      {/* Tellicherry peppercorns on the plinth */}
      {peppercorns.map((corn) => (
        <mesh key={corn.key} position={corn.position} castShadow>
          <sphereGeometry args={[0.055, 20, 16]} />
          <meshStandardMaterial {...pbr(textures.pepper, 0.9)} roughness={0.76} metalness={0} />
        </mesh>
      ))}

      {/* Turmeric finger resting behind the pod */}
      <mesh position={[0.5, 0.08, -0.52]} rotation={[0, 0.4, PI / 2]} castShadow>
        <capsuleGeometry args={[0.075, 0.34, 12, 24]} />
        <meshStandardMaterial {...pbr(textures.turmeric, 0.9)} roughness={0.66} metalness={0} />
      </mesh>
    </group>
  );
}
