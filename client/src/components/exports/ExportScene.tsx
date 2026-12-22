import { Suspense, useEffect, useRef, useState, type ComponentRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { type Group, Vector3 } from 'three';
import type { TextureLibrary } from '../../lib/procedural';
import { CashewCase, CASHEW } from '../three/CashewCase';
import { Coconut, COCONUT } from '../three/Coconut';
import { CRATE, ExportCrate } from '../three/ExportCrate';
import { SpiceCanister, SPICE } from '../three/SpiceCanister';
import { PI, TAU } from '../three/math';
import { SpecPin } from './SpecPin';
import { PRODUCT_LINES } from '../../lib/exportContent';

/** World-space offset that centres every product in the frame. */
const STAGE_BASE_Y = -0.78;
export const CAMERA_HOME = { y: 0.5, z: 5.2, targetY: 0.05 };

interface ExportSceneProps {
  textures: TextureLibrary;
  active: number;
  chapter: number;
  manualRef: MutableRefObject<number | null>;
  reduceMotion: boolean;
  resetSignal: number;
}

/** Exponential smoothing that stays frame-rate independent. */
function damp(current: number, target: number, lambda: number, delta: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * delta));
}

/** Responsive camera framing with a working reset target. */
function StageControls({ reduceMotion, resetSignal }: { reduceMotion: boolean; resetSignal: number }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, size } = useThree();
  const [idle, setIdle] = useState(true);
  const idleTimer = useRef<number | undefined>(undefined);
  const targetDistance = useRef(CAMERA_HOME.z);
  const offset = useRef(new Vector3());

  useEffect(() => {
    camera.position.set(0, CAMERA_HOME.y, CAMERA_HOME.z);
    camera.lookAt(0, CAMERA_HOME.targetY, 0);
    const instance = controls.current;
    if (instance) {
      instance.target.set(0, CAMERA_HOME.targetY, 0);
      instance.update();
      instance.saveState();
    }
  }, [camera]);

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    targetDistance.current = aspect < 1 ? CAMERA_HOME.z / Math.max(0.48, aspect * 0.85) : CAMERA_HOME.z;
  }, [size.width, size.height]);

  useFrame((_, delta) => {
    const target = controls.current?.target;
    if (!target) return;

    const direction = offset.current.copy(camera.position).sub(target);
    const distance = damp(direction.length(), targetDistance.current, 5, Math.min(delta, 0.05));
    camera.position.copy(target).add(direction.normalize().multiplyScalar(distance));
  });

  useEffect(() => {
    if (resetSignal === 0) return;
    controls.current?.reset();
    controls.current?.update();
  }, [resetSignal]);

  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.075}
      enableZoom={false}
      enablePan={false}
      rotateSpeed={0.85}
      autoRotate={!reduceMotion && idle}
      autoRotateSpeed={0.65}
      minPolarAngle={PI * 0.17}
      maxPolarAngle={PI * 0.52}
      onStart={() => {
        setIdle(false);
        window.clearTimeout(idleTimer.current);
      }}
      onEnd={() => {
        window.clearTimeout(idleTimer.current);
        idleTimer.current = window.setTimeout(() => setIdle(true), 2200);
      }}
    />
  );
}

export function ExportScene({
  textures,
  active,
  chapter,
  manualRef,
  reduceMotion,
  resetSignal,
}: ExportSceneProps) {
  const stageRef = useRef<Group>(null);

  const openRef = useRef(0);
  const introRef = useRef(1);
  const zoomRef = useRef(1);
  const lockRef = useRef(0);

  const coconutLid = useRef<Group>(null);
  const coconutBottom = useRef<Group>(null);
  const coconutTop = useRef<Group>(null);

  const spiceLid = useRef<Group>(null);
  const spicePodTop = useRef<Group>(null);
  const spicePodBottom = useRef<Group>(null);

  const caseFlapFront = useRef<Group>(null);
  const caseFlapBack = useRef<Group>(null);
  const caseFlapLeft = useRef<Group>(null);
  const caseFlapRight = useRef<Group>(null);
  const casePack = useRef<Group>(null);
  const caseKernels = useRef<Group>(null);

  // Snap the intro scale down whenever the product changes, then ease back up.
  useEffect(() => {
    introRef.current = 0.86;
  }, [active]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = manualRef.current ?? 0;
    openRef.current = damp(openRef.current, target, 6.5, dt);
    const open = openRef.current;

    if (active === 0) {
      if (coconutLid.current) coconutLid.current.rotation.x = open * CRATE.lidOpenAngle;
      if (coconutTop.current) {
        coconutTop.current.position.y = open * COCONUT.openLift;
        coconutTop.current.rotation.z = -open * 0.42;
        coconutTop.current.rotation.x = open * 0.12;
      }
      if (coconutBottom.current) coconutBottom.current.position.y = open * 0.06;
    } else if (active === 1) {
      if (spiceLid.current) {
        spiceLid.current.position.y = SPICE.canisterHeight + 0.12 + open * SPICE.lidOpenLift;
        spiceLid.current.rotation.y = open * TAU * 1.6;
      }
      if (spicePodTop.current) {
        spicePodTop.current.position.y = open * SPICE.podOpenGap;
        spicePodTop.current.rotation.z = open * 0.24;
      }
      if (spicePodBottom.current) spicePodBottom.current.position.y = -open * 0.05;
    } else {
      if (caseFlapFront.current) caseFlapFront.current.rotation.x = -open * CASHEW.flapOpenAngle;
      if (caseFlapBack.current) caseFlapBack.current.rotation.x = open * CASHEW.flapOpenAngle;
      if (caseFlapLeft.current) caseFlapLeft.current.rotation.z = open * CASHEW.flapOpenAngle;
      if (caseFlapRight.current) caseFlapRight.current.rotation.z = -open * CASHEW.flapOpenAngle;
      if (casePack.current) casePack.current.position.y = open * CASHEW.packLift;
      if (caseKernels.current) {
        const spread = Math.max(0.0001, open);
        caseKernels.current.scale.setScalar(spread);
        caseKernels.current.visible = open > 0.02;
        caseKernels.current.rotation.y = (1 - open) * 0.7;
      }
    }

    // Chapter 03 pushes in, chapter 01 / 04 pull back out.
    zoomRef.current = damp(zoomRef.current, chapter === 2 ? 1.3 : 1, 4.5, dt);
    introRef.current = damp(introRef.current, 1, 6, dt);
    lockRef.current = damp(lockRef.current, chapter === 3 ? 0.38 : 0, 4, dt);

    if (stageRef.current) {
      stageRef.current.scale.setScalar(zoomRef.current * introRef.current);
      stageRef.current.rotation.y = lockRef.current;
    }
  });

  return (
    <>
      <fog attach="fog" args={['#0A1322', 9, 24]} />
      <color attach="background" args={['#0A1322']} />

      <ambientLight intensity={0.3} />
      <hemisphereLight args={['#101D32', '#0A1322', 0.55]} />
      <directionalLight
        position={[3.4, 5.6, 3.6]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0007}
      />
      <directionalLight position={[-4.2, 3.2, -3.6]} intensity={1.15} color="#B18A48" />
      <directionalLight position={[2.6, 1.4, -3.4]} intensity={0.55} color="#6A7E9E" />

      <Suspense fallback={null}>
        <Environment resolution={256} frames={1}>
          <Lightformer intensity={2.4} position={[0, 4.4, -4.2]} scale={[11, 11, 1]} color="#FFFFFF" />
          <Lightformer intensity={1.5} position={[-4.4, 2.2, 2.4]} scale={[6, 6, 1]} color="#C9A869" />
          <Lightformer intensity={1.1} position={[4.4, 1.6, 2.2]} scale={[6, 6, 1]} color="#6A7E9E" />
          <Lightformer
            intensity={0.7}
            position={[0, -4.2, 0]}
            rotation={[PI / 2, 0, 0]}
            scale={[12, 12, 1]}
            color="#101D32"
          />
        </Environment>
      </Suspense>

      {/* Studio floor */}
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, STAGE_BASE_Y - 0.006, 0]} receiveShadow>
        <planeGeometry args={[44, 44]} />
        <meshStandardMaterial color="#0B1524" roughness={0.88} metalness={0.16} />
      </mesh>

      <ContactShadows
        position={[0, STAGE_BASE_Y + 0.002, 0]}
        opacity={0.62}
        scale={12}
        blur={2.6}
        far={3.6}
        resolution={256}
        color="#000000"
      />

      <group ref={stageRef} position={[0, STAGE_BASE_Y, 0]}>
        {active === 0 ? (
          <>
            <ExportCrate textures={textures} lidRef={coconutLid} />
            <group position={[0, COCONUT.radius + CRATE.wall, 0]}>
              <Coconut textures={textures} bottomRef={coconutBottom} topRef={coconutTop} />
            </group>
          </>
        ) : null}

        {active === 1 ? (
          <SpiceCanister
            textures={textures}
            lidRef={spiceLid}
            podTopRef={spicePodTop}
            podBottomRef={spicePodBottom}
          />
        ) : null}

        {active === 2 ? (
          <CashewCase
            textures={textures}
            flapFrontRef={caseFlapFront}
            flapBackRef={caseFlapBack}
            flapLeftRef={caseFlapLeft}
            flapRightRef={caseFlapRight}
            packRef={casePack}
            kernelRef={caseKernels}
          />
        ) : null}

        {/* Interactive spec pins, one set per product */}
        {PRODUCT_LINES[active].pins.map((pin, index) => (
          <SpecPin key={pin.id} pin={pin} index={index} visible={chapter === 2} />
        ))}
      </group>

      <StageControls reduceMotion={reduceMotion} resetSignal={resetSignal} />
    </>
  );
}
