import { Suspense, useEffect, useRef, useState, type ComponentRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { type Group, type PointLight, PerspectiveCamera, Vector3 } from 'three';
import type { TextureLibrary } from '../../lib/procedural';
import { CashewCase, CASHEW } from '../three/CashewCase';
import { Coconut, COCONUT } from '../three/Coconut';
import { CRATE, ExportCrate } from '../three/ExportCrate';
import { InsideCargoBays } from '../three/InsideCargoBays';
import { SpiceCanister, SPICE } from '../three/SpiceCanister';
import { PI, TAU } from '../three/math';

const STAGE_BASE_Y = -0.78;
export const CAMERA_HOME = { y: 0.5, z: 5.2, targetY: 0.05 };

export type StageViewMode = 'outside' | 'entering' | 'inside' | 'exiting';

interface ExportSceneProps {
  textures: TextureLibrary;
  active: number;
  chapter: number;
  manualRef: MutableRefObject<number | null>;
  reduceMotion: boolean;
  resetSignal: number;
  viewMode: StageViewMode;
  onToggleView: () => void;
  frameAspect: number;
  shadowResolution: number;
  lowPower: boolean;
  onSelectProduct: (index: number) => void;
}

function damp(current: number, target: number, lambda: number, delta: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * delta));
}

function StageControls({
  reduceMotion,
  resetSignal,
  viewMode,
  active,
  frameAspect,
}: {
  reduceMotion: boolean;
  resetSignal: number;
  viewMode: StageViewMode;
  active: number;
  frameAspect: number;
}) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, size } = useThree();
  const [idle, setIdle] = useState(true);
  const idleTimer = useRef<number | undefined>(undefined);
  const focusPending = useRef(false);
  const homePosition = useRef(new Vector3(0, CAMERA_HOME.y, CAMERA_HOME.z));
  const homeTarget = useRef(new Vector3(0, CAMERA_HOME.targetY, 0));
  const insidePosition = useRef(new Vector3(0, -0.03, 0.82));
  const insideTarget = useRef(new Vector3(0, -0.17, -0.35));
  const transitioning = viewMode === 'entering' || viewMode === 'exiting';
  const inside = viewMode === 'entering' || viewMode === 'inside';

  useEffect(() => {
    const aspect = frameAspect || size.width / Math.max(1, size.height);
    if (camera instanceof PerspectiveCamera) {
      camera.fov = inside
        ? aspect < 1
          ? 84
          : aspect < 1.5
            ? 84
            : 78
        : aspect < 1
          ? 43
          : aspect < 1.5
            ? 38
            : 34;
      camera.updateProjectionMatrix();
    }

    const distance = aspect < 1 ? 5.9 : aspect < 1.5 ? 5.2 : 4.8;
    homePosition.current.set(0, CAMERA_HOME.y, distance);
    const productFocusX = active === 0 ? -0.48 : active === 1 ? 0 : 0.48;
    const focusX = viewMode === 'entering' ? 0 : productFocusX;
    insidePosition.current.set(focusX, -0.03, aspect < 1 ? 0.95 : 0.82);
    insideTarget.current.set(focusX, -0.17, -0.35);
    focusPending.current = true;
  }, [active, camera, frameAspect, inside, size.height, size.width, viewMode]);

  useEffect(() => {
    if (resetSignal === 0) return;
    focusPending.current = true;
  }, [resetSignal, viewMode]);

  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const instance = controls.current;
    const movingInside = viewMode === 'entering' || viewMode === 'inside';
    const cameraTarget = movingInside ? insidePosition.current : homePosition.current;
    const lookTarget = movingInside ? insideTarget.current : homeTarget.current;

    if (instance) instance.enabled = !transitioning && !focusPending.current;

    if (transitioning || focusPending.current) {
      const factor = reduceMotion ? 18 : 5.2;
      camera.position.x = damp(camera.position.x, cameraTarget.x, factor, dt);
      camera.position.y = damp(camera.position.y, cameraTarget.y, factor, dt);
      camera.position.z = damp(camera.position.z, cameraTarget.z, factor, dt);

      if (instance) {
        instance.target.x = damp(instance.target.x, lookTarget.x, factor, dt);
        instance.target.y = damp(instance.target.y, lookTarget.y, factor, dt);
        instance.target.z = damp(instance.target.z, lookTarget.z, factor, dt);
        instance.update();
      } else {
        camera.lookAt(lookTarget);
      }

      if (camera.position.distanceTo(cameraTarget) < 0.018) focusPending.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enableZoom={inside}
      enablePan={false}
      rotateSpeed={0.7}
      autoRotate={!reduceMotion && viewMode === 'outside' && idle}
      autoRotateSpeed={0.42}
      minDistance={inside ? 0.72 : 4.2}
      maxDistance={inside ? 1.8 : 6.4}
      minPolarAngle={inside ? PI * 0.2 : PI * 0.18}
      maxPolarAngle={inside ? PI * 0.78 : PI * 0.55}
      onStart={() => {
        focusPending.current = false;
        setIdle(false);
        window.clearTimeout(idleTimer.current);
      }}
      onEnd={() => {
        window.clearTimeout(idleTimer.current);
        idleTimer.current = window.setTimeout(() => setIdle(true), 1800);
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
  viewMode,
  onToggleView,
  frameAspect,
  shadowResolution,
  lowPower,
  onSelectProduct,
}: ExportSceneProps) {
  const stageRef = useRef<Group>(null);
  const elapsed = useRef(0);
  const pointer = useThree((state) => state.pointer);
  const viewportWidth = useThree((state) => state.size.width);
  const openRef = useRef(0);
  const doorOpenRef = useRef(0);
  const interiorGlow = useRef<PointLight>(null);
  const introRef = useRef(1);
  const zoomRef = useRef(1);
  const lockRef = useRef(0);

  const coconutLid = useRef<Group>(null);
  const doorLeft = useRef<Group>(null);
  const doorRight = useRef<Group>(null);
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
  const isInside = viewMode === 'entering' || viewMode === 'inside';

  useEffect(() => {
    introRef.current = 0.86;
  }, [active]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsed.current += dt;
    const packageTarget = manualRef.current ?? (chapter === 1 || chapter === 2 ? 1 : 0);
    openRef.current = damp(openRef.current, packageTarget, reduceMotion ? 12 : 6.5, dt);
    doorOpenRef.current = damp(doorOpenRef.current, isInside ? 1 : 0, reduceMotion ? 12 : 4.8, dt);
    if (interiorGlow.current) {
      interiorGlow.current.intensity = damp(interiorGlow.current.intensity, isInside ? 1.1 : 0.18, 5, dt);
    }
    const open = openRef.current;
    const doorOpen = doorOpenRef.current;

    if (doorLeft.current) doorLeft.current.rotation.y = -doorOpen * 1.22;
    if (doorRight.current) doorRight.current.rotation.y = doorOpen * 1.22;

    if (coconutLid.current) coconutLid.current.rotation.x = open * CRATE.lidOpenAngle;
    if (coconutTop.current) {
      coconutTop.current.position.y = open * COCONUT.openLift;
      coconutTop.current.rotation.z = -open * 0.42;
      coconutTop.current.rotation.x = open * 0.12;
    }
    if (coconutBottom.current) coconutBottom.current.position.y = open * 0.06;

    if (spiceLid.current) {
      spiceLid.current.position.y = SPICE.canisterHeight + 0.12 + open * SPICE.lidOpenLift;
      spiceLid.current.rotation.y = open * TAU * 1.6;
    }
    if (spicePodTop.current) {
      spicePodTop.current.position.y = open * SPICE.podOpenGap;
      spicePodTop.current.rotation.z = open * 0.24;
    }
    if (spicePodBottom.current) spicePodBottom.current.position.y = -open * 0.05;

    if (caseFlapFront.current) caseFlapFront.current.rotation.x = -open * CASHEW.flapOpenAngle;
    if (caseFlapBack.current) caseFlapBack.current.rotation.x = open * CASHEW.flapOpenAngle;
    if (caseFlapLeft.current) caseFlapLeft.current.rotation.z = open * CASHEW.flapOpenAngle;
    if (caseFlapRight.current) caseFlapRight.current.rotation.z = -open * CASHEW.flapOpenAngle;
    if (casePack.current) casePack.current.position.y = open * CASHEW.packLift;
    if (caseKernels.current) {
      caseKernels.current.scale.setScalar(Math.max(0.0001, open));
      caseKernels.current.visible = open > 0.02;
      caseKernels.current.rotation.y = (1 - open) * 0.7;
    }

    zoomRef.current = damp(zoomRef.current, chapter === 2 ? 1.08 : 1, 4.5, dt);
    introRef.current = damp(introRef.current, 1, 6, dt);
    lockRef.current = damp(lockRef.current, chapter === 3 ? 0.22 : 0, 4, dt);

    if (stageRef.current) {
      stageRef.current.scale.setScalar(zoomRef.current * introRef.current);
      stageRef.current.position.y = STAGE_BASE_Y + (reduceMotion ? 0 : Math.sin(elapsed.current * 0.7) * 0.012);
      const parallax = reduceMotion || viewportWidth < 1024 ? 0 : pointer.x * 0.045;
      stageRef.current.rotation.y = lockRef.current + parallax;
      stageRef.current.rotation.x = reduceMotion || viewportWidth < 1024 ? 0 : pointer.y * 0.018;
    }
  });

  return (
    <>
      <fog attach="fog" args={['#0A1322', 8, 24]} />
      <color attach="background" args={['#0A1322']} />

      <ambientLight intensity={0.34} />
      <hemisphereLight args={['#101D32', '#0A1322', 0.62]} />
      <directionalLight
        position={[3.4, 5.6, 3.6]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[shadowResolution, shadowResolution]}
        shadow-bias={-0.0007}
      />
      <directionalLight position={[-4.2, 3.2, -3.6]} intensity={1.15} color="#B18A48" />
      <directionalLight position={[2.6, 1.4, -3.4]} intensity={0.55} color="#6A7E9E" />

      <Suspense fallback={null}>
        <Environment resolution={lowPower ? 128 : 256} frames={1}>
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

      <mesh rotation={[-PI / 2, 0, 0]} position={[0, STAGE_BASE_Y - 0.006, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0B1524" roughness={0.88} metalness={0.16} />
      </mesh>

      <ContactShadows
        position={[0, STAGE_BASE_Y + 0.002, 0]}
        opacity={0.58}
        scale={6}
        blur={2.2}
        far={3.2}
        resolution={shadowResolution < 1024 ? 128 : 256}
        color="#000000"
      />

      <group
        ref={stageRef}
        position={[0, STAGE_BASE_Y, 0]}
        onClick={(event) => {
          event.stopPropagation();
          if (viewMode === 'outside') onToggleView();
        }}
      >
        <pointLight ref={interiorGlow} position={[0, 0.72, 0.2]} color="#D8C18E" intensity={0.18} distance={3.5} />
        <ExportCrate
          textures={textures}
          lidRef={coconutLid}
          doorLeftRef={doorLeft}
          doorRightRef={doorRight}
          lowPower={lowPower}
        />

        <group visible={isInside}>
          <InsideCargoBays
            textures={textures}
            active={active}
            lowPower={lowPower}
            enabled={isInside}
            onSelectProduct={onSelectProduct}
          />
        </group>

        {active === 0 ? (
          <group visible={!isInside} position={[0, COCONUT.radius + CRATE.wall, 0]}>
            <Coconut textures={textures} bottomRef={coconutBottom} topRef={coconutTop} />
          </group>
        ) : null}

        {active === 1 ? (
          <group visible={!isInside}>
            <SpiceCanister
              textures={textures}
              lidRef={spiceLid}
              podTopRef={spicePodTop}
              podBottomRef={spicePodBottom}
            />
          </group>
        ) : null}

        {active === 2 ? (
          <group visible={!isInside} position={[0, 0.2, 0]} scale={0.65}>
            <CashewCase
              textures={textures}
              flapFrontRef={caseFlapFront}
              flapBackRef={caseFlapBack}
              flapLeftRef={caseFlapLeft}
              flapRightRef={caseFlapRight}
              packRef={casePack}
              kernelRef={caseKernels}
            />
          </group>
        ) : null}
      </group>

      <StageControls
        reduceMotion={reduceMotion}
        resetSignal={resetSignal}
        viewMode={viewMode}
        active={active}
        frameAspect={frameAspect}
      />
    </>
  );
}
