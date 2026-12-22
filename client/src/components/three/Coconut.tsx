import type { MutableRefObject } from 'react';
import { PI, TAU } from './math';
import { DoubleSide, type Group } from 'three';
import type { TextureLibrary } from '../../lib/procedural';
import { pbr } from './materials';

/** Dimensions of the split export coconut, in world units. */
export const COCONUT = {
  radius: 0.46,
  kernelRatio: 0.62,
  /** How far the top half lifts when the nut opens. */
  openLift: 0.88,
} as const;

interface CoconutProps {
  textures: TextureLibrary;
  bottomRef: MutableRefObject<Group | null>;
  topRef: MutableRefObject<Group | null>;
}

/**
 * A coconut built from two mirrored hemispheres. Each half carries the fibrous
 * coir shell, the inner shell lip, the white kernel dome and a translucent
 * water core, with the export cross-section painted onto the cut face.
 */
function Half({ textures }: { textures: TextureLibrary }) {
  const R = COCONUT.radius;
  const kernelR = R * COCONUT.kernelRatio;

  return (
    <group>
      {/* Fibrous coir outer shell — the lower hemisphere in local space. */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[R, 64, 40, 0, TAU, PI / 2, PI / 2]} />
        <meshStandardMaterial {...pbr(textures.coir, 1.2)} roughness={1} metalness={0} />
      </mesh>

      {/* The flat export face: coir rim, inner shell band, kernel, cavity. */}
      <mesh rotation={[-PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[R, 72]} />
        <meshStandardMaterial {...pbr(textures.crossSection, 0.85)} side={DoubleSide} roughness={0.72} metalness={0} />
      </mesh>

      {/* Inner brown shell thickness, standing proud of the cut. */}
      <mesh position={[0, 0.012, 0]} rotation={[-PI / 2, 0, 0]}>
        <ringGeometry args={[R * 0.86, R * 0.965, 72]} />
        <meshStandardMaterial {...pbr(textures.innerShell, 0.95)} side={DoubleSide} roughness={0.9} metalness={0} />
      </mesh>

      {/* Crisp white kernel, domed out of the cut plane. */}
      <mesh position={[0, 0.014, 0]} scale={[1, 0.17, 1]} castShadow>
        <sphereGeometry args={[kernelR, 56, 22, 0, TAU, 0, PI / 2]} />
        <meshStandardMaterial {...pbr(textures.kernel, 0.9)} roughness={0.5} metalness={0} />
      </mesh>

      {/* Fresh water core, sitting inside the kernel ring. */}
      <mesh position={[0, 0.022, 0]} scale={[1, 0.09, 1]}>
        <sphereGeometry args={[kernelR * 0.52, 40, 16, 0, TAU, 0, PI / 2]} />
        <meshPhysicalMaterial
          color="#cfe6d6"
          transparent
          opacity={0.55}
          roughness={0.06}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>
    </group>
  );
}

export function Coconut({ textures, bottomRef, topRef }: CoconutProps) {
  const R = COCONUT.radius;

  return (
    <group>
      {/* Bottom half — the half that stays seated in the crate. */}
      <group ref={bottomRef}>
        <Half textures={textures} />
      </group>

      {/* Top half — flipped so the two halves form a whole nut when closed. */}
      <group ref={topRef}>
        <group rotation={[PI, 0, 0]}>
          <Half textures={textures} />
        </group>
      </group>

      {/* Germination pores on the seated half, a small procedural detail. */}
      {[0, 1, 2].map((index) => {
        const angle = (index / 3) * TAU;
        return (
          <mesh
            key={`pore-${index}`}
            position={[Math.cos(angle) * R * 0.24, -R * 0.94, Math.sin(angle) * R * 0.24]}
          >
            <sphereGeometry args={[R * 0.07, 20, 16]} />
            <meshStandardMaterial {...pbr(textures.innerShell, 0.8)} roughness={0.85} metalness={0} />
          </mesh>
        );
      })}
    </group>
  );
}
