import type { MutableRefObject } from 'react';
import { DoubleSide, type Group } from 'three';
import { PI } from './math';
import type { TextureLibrary } from '../../lib/procedural';
import { pbr } from './materials';

/** Layout of the cashew / agro export case, in world units. */
export const CASHEW = {
  width: 1.5,
  height: 0.62,
  wall: 0.03,
  flapLength: 0.72,
  flapOpenAngle: 1.45,
  packLift: 0.5,
  /** Named grade markers used by the exploded view. */
  gradeLabels: [
    { id: 'W180', text: 'W180 · King', position: [-0.46, 1.62, 0] as [number, number, number] },
    { id: 'W240', text: 'W240 · Premium', position: [0, 1.68, 0] as [number, number, number] },
    { id: 'W320', text: 'W320 · Standard', position: [0.46, 1.62, 0] as [number, number, number] },
  ],
} as const;

interface CashewProps {
  textures: TextureLibrary;
  flapFrontRef: MutableRefObject<Group | null>;
  flapBackRef: MutableRefObject<Group | null>;
  flapLeftRef: MutableRefObject<Group | null>;
  flapRightRef: MutableRefObject<Group | null>;
  /** Vacuum barrier pack that rises out of the case. */
  packRef: MutableRefObject<Group | null>;
  /** Exploded whole-kernel grades; scaled in by the stage. */
  kernelRef: MutableRefObject<Group | null>;
}

/** A single whole cashew kernel, modelled as a flattened arc. */
function CashewKernel({ textures, radius, tube }: { textures: TextureLibrary; radius: number; tube: number }) {
  return (
    <mesh rotation={[-PI / 2, 0, 0]} scale={[1, 0.6, 1]} castShadow>
      <torusGeometry args={[radius, tube, 14, 44, PI * 0.88]} />
      <meshStandardMaterial {...pbr(textures.kernel, 0.55)} color="#f2e6c9" roughness={0.44} metalness={0.04} />
    </mesh>
  );
}

export function CashewCase({
  textures,
  flapFrontRef,
  flapBackRef,
  flapLeftRef,
  flapRightRef,
  packRef,
  kernelRef,
}: CashewProps) {
  const W = CASHEW.width;
  const H = CASHEW.height;
  const wall = CASHEW.wall;
  const half = W / 2;

  const walls = [
    { key: 'floor', position: [0, wall / 2, 0], size: [W, wall, W] },
    { key: 'front', position: [0, H / 2, half - wall / 2], size: [W, H, wall] },
    { key: 'back', position: [0, H / 2, -half + wall / 2], size: [W, H, wall] },
    { key: 'left', position: [-half + wall / 2, H / 2, 0], size: [wall, H, W - wall * 2] },
    { key: 'right', position: [half - wall / 2, H / 2, 0], size: [wall, H, W - wall * 2] },
  ] as Array<{ key: string; position: [number, number, number]; size: [number, number, number] }>;

  return (
    <group>
      {/* Kraft carton body */}
      {walls.map((section) => (
        <mesh key={section.key} position={section.position} castShadow receiveShadow>
          <boxGeometry args={section.size} />
          <meshStandardMaterial {...pbr(textures.carton, 0.9)} roughness={0.86} metalness={0.02} />
        </mesh>
      ))}

      {/* Branded stencil on the front wall */}
      <mesh position={[0, H * 0.55, half + 0.002]}>
        <planeGeometry args={[1.05, 0.26]} />
        <meshStandardMaterial
          map={textures.stencilBrand}
          transparent
          depthWrite={false}
          side={DoubleSide}
          roughness={0.4}
          metalness={0.45}
        />
      </mesh>

      {/* Folding top flaps */}
      <group ref={flapFrontRef} position={[0, H, half]}>
        <mesh position={[0, wall / 2, -CASHEW.flapLength / 2]} castShadow>
          <boxGeometry args={[W, wall, CASHEW.flapLength]} />
          <meshStandardMaterial {...pbr(textures.carton, 0.9)} roughness={0.86} metalness={0.02} />
        </mesh>
      </group>
      <group ref={flapBackRef} position={[0, H, -half]}>
        <mesh position={[0, wall / 2, CASHEW.flapLength / 2]} castShadow>
          <boxGeometry args={[W, wall, CASHEW.flapLength]} />
          <meshStandardMaterial {...pbr(textures.carton, 0.9)} roughness={0.86} metalness={0.02} />
        </mesh>
      </group>
      <group ref={flapLeftRef} position={[-half, H, 0]}>
        <mesh position={[CASHEW.flapLength / 2, wall / 2, 0]} castShadow>
          <boxGeometry args={[CASHEW.flapLength, wall, W - wall * 2]} />
          <meshStandardMaterial {...pbr(textures.carton, 0.9)} roughness={0.86} metalness={0.02} />
        </mesh>
      </group>
      <group ref={flapRightRef} position={[half, H, 0]}>
        <mesh position={[-CASHEW.flapLength / 2, wall / 2, 0]} castShadow>
          <boxGeometry args={[CASHEW.flapLength, wall, W - wall * 2]} />
          <meshStandardMaterial {...pbr(textures.carton, 0.9)} roughness={0.86} metalness={0.02} />
        </mesh>
      </group>

      {/* Vacuum barrier pack inside the case */}
      <group ref={packRef}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[W - 0.26, 0.4, W - 0.26]} />
          <meshStandardMaterial {...pbr(textures.foil, 1.1)} roughness={0.26} metalness={0.42} />
        </mesh>
        {/* Purity seal on the pack face */}
        <mesh position={[0, 0.5, 0.53]} rotation={[-PI / 2, 0, 0]}>
          <planeGeometry args={[0.72, 0.18]} />
          <meshStandardMaterial
            map={textures.stencilGrade}
            transparent
            depthWrite={false}
            side={DoubleSide}
            roughness={0.35}
            metalness={0.5}
          />
        </mesh>
      </group>

      {/* Exploded whole-kernel grades (scaled in by the stage) */}
      <group ref={kernelRef} position={[0, 0.6, 0]}>
        <group position={[-0.46, 0.95, 0]}>
          <CashewKernel textures={textures} radius={0.15} tube={0.062} />
          <mesh position={[0, 0.02, 0.2]}>
            <CashewKernel textures={textures} radius={0.11} tube={0.048} />
          </mesh>
        </group>
        <group position={[0, 1.0, 0]}>
          <CashewKernel textures={textures} radius={0.123} tube={0.052} />
          <mesh position={[0, 0.02, 0.18]}>
            <CashewKernel textures={textures} radius={0.123} tube={0.052} />
          </mesh>
        </group>
        <group position={[0.46, 0.95, 0]}>
          <CashewKernel textures={textures} radius={0.105} tube={0.045} />
          <mesh position={[0, 0.02, 0.17]}>
            <CashewKernel textures={textures} radius={0.09} tube={0.038} />
          </mesh>
          <mesh position={[0, 0.02, -0.17]}>
            <CashewKernel textures={textures} radius={0.09} tube={0.038} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
