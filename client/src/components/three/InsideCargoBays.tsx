import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { DoubleSide, Raycaster, Vector2, type Group } from 'three';
import type { TextureLibrary } from '../../lib/procedural';

interface InsideCargoBaysProps {
  textures: TextureLibrary;
  active: number;
  lowPower: boolean;
  enabled: boolean;
  onSelectProduct: (index: number) => void;
}

const BAY_CENTERS = [-0.48, 0, 0.48] as const;

export function InsideCargoBays({ textures, active, lowPower, enabled, onSelectProduct }: InsideCargoBaysProps) {
  const baysRef = useRef<Group>(null);
  const raycaster = useMemo(() => new Raycaster(), []);
  const pointer = useMemo(() => new Vector2(), []);
  const { camera, gl } = useThree();
  const onSelectRef = useRef(onSelectProduct);
  onSelectRef.current = onSelectProduct;

  useEffect(() => {
    if (!enabled) return;

    const canvas = gl.domElement;
    const handleClick = (event: MouseEvent) => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const intersections = raycaster.intersectObjects(baysRef.current?.children ?? [], true);
      const hit = intersections.find(
        (intersection) =>
          typeof intersection.object.userData.productIndex === 'number' &&
          Number.isInteger(intersection.object.userData.productIndex),
      );
      if (hit && typeof hit.object.userData.productIndex === 'number') {
        onSelectRef.current(hit.object.userData.productIndex);
      }
    };

    canvas.addEventListener('click', handleClick);
    return () => canvas.removeEventListener('click', handleClick);
  }, [camera, enabled, gl, pointer, raycaster]);

  return (
    <group ref={baysRef}>
      <mesh position={[0, 0.22, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[1.72, 0.08, 1.24]} />
        <meshStandardMaterial
          map={textures.timber.map}
          normalMap={textures.timber.normalMap}
          roughnessMap={textures.timber.roughnessMap}
          roughness={0.88}
          metalness={0.04}
        />
      </mesh>

      {[0.32, 0.88].map((y) => (
        <mesh key={`shelf-${y}`} position={[0, y, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[1.72, 0.045, 1.18]} />
          <meshStandardMaterial
            map={textures.timber.map}
            normalMap={textures.timber.normalMap}
            roughnessMap={textures.timber.roughnessMap}
            roughness={0.86}
            metalness={0.04}
          />
        </mesh>
      ))}

      {[-0.58, 0.58].map((x) => (
        <mesh key={`divider-${x}`} position={[x, 0.62, -0.18]} castShadow>
          <boxGeometry args={[0.035, 0.62, 1.16]} />
          <meshStandardMaterial
            map={textures.brass.map}
            normalMap={textures.brass.normalMap}
            roughnessMap={textures.brass.roughnessMap}
            roughness={0.38}
            metalness={0.94}
          />
        </mesh>
      ))}

      {BAY_CENTERS.map((x, index) => (
        <mesh
          key={`bay-hit-area-${index}`}
          position={[x, 0.65, 0]}
          userData={{ productIndex: index }}
        >
          <boxGeometry args={[0.46, 0.64, 0.04]} />
          <meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
        </mesh>
      ))}

      {BAY_CENTERS.map((x, index) => (
        <group
          key={`cargo-bay-${index}`}
          position={[x, 0.34, -0.18]}
          scale={active === index ? 1.06 : 0.94}
        >
          <mesh position={[0, 0.015, 0]} receiveShadow>
            <boxGeometry args={[0.48, 0.035, 0.86]} />
            <meshStandardMaterial
              map={textures.brass.map}
              normalMap={textures.brass.normalMap}
              roughnessMap={textures.brass.roughnessMap}
              roughness={0.4}
              metalness={0.9}
            />
          </mesh>

          {index === 0 ? (
            <group position={[0, 0.25, 0]}>
              <mesh
                position={[0, 0.03, 0]}
                castShadow
                receiveShadow
                scale={[1.08, 0.88, 0.94]}
              >
                <sphereGeometry args={[0.21, 28, 20]} />
                <meshStandardMaterial
                  map={textures.coir.map}
                  normalMap={textures.coir.normalMap}
                  roughnessMap={textures.coir.roughnessMap}
                  roughness={0.94}
                  metalness={0}
                />
              </mesh>
              <mesh position={[0, -0.18, 0.12]} castShadow receiveShadow scale={[0.72, 0.66, 0.72]}>
                <sphereGeometry args={[0.21, 24, 18]} />
                <meshStandardMaterial
                  map={textures.coir.map}
                  normalMap={textures.coir.normalMap}
                  roughnessMap={textures.coir.roughnessMap}
                  roughness={0.94}
                  metalness={0}
                />
              </mesh>
            </group>
          ) : null}

          {index === 1 ? (
            <group position={[0, 0.24, 0]}>
              <mesh position={[0, 0.18, 0]} castShadow>
                <cylinderGeometry args={[0.12, 0.12, 0.38, 24, 1, true]} />
                <meshPhysicalMaterial
                  color="#bfe0d6"
                  transparent
                  opacity={0.24}
                  roughness={0.12}
                  clearcoat={lowPower ? 0.4 : 0.8}
                  transmission={lowPower ? 0 : 0.06}
                  side={DoubleSide}
                />
              </mesh>
              <mesh position={[0, 0.16, 0]}>
                <cylinderGeometry args={[0.095, 0.095, 0.25, 20]} />
                <meshStandardMaterial
                  map={textures.cardamom.map}
                  normalMap={textures.cardamom.normalMap}
                  roughnessMap={textures.cardamom.roughnessMap}
                  roughness={0.7}
                />
              </mesh>
              <mesh position={[0, 0.4, 0]}>
                <cylinderGeometry args={[0.13, 0.13, 0.075, 24]} />
                <meshStandardMaterial
                  map={textures.brass.map}
                  normalMap={textures.brass.normalMap}
                  roughnessMap={textures.brass.roughnessMap}
                  roughness={0.3}
                  metalness={0.96}
                />
              </mesh>
            </group>
          ) : null}

          {index === 2 ? (
            <group position={[0, 0.19, 0]}>
              <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.34, 0.34, 0.42]} />
                <meshStandardMaterial
                  map={textures.carton.map}
                  normalMap={textures.carton.normalMap}
                  roughnessMap={textures.carton.roughnessMap}
                  roughness={0.88}
                  metalness={0.02}
                />
              </mesh>
              <mesh position={[0, 0.37, 0.02]}>
                <boxGeometry args={[0.26, 0.025, 0.31]} />
                <meshStandardMaterial
                  map={textures.foil.map}
                  normalMap={textures.foil.normalMap}
                  roughnessMap={textures.foil.roughnessMap}
                  roughness={0.3}
                  metalness={0.38}
                />
              </mesh>
            </group>
          ) : null}
        </group>
      ))}
    </group>
  );
}
