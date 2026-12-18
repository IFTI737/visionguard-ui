"use client";

/**
 * The landing hero: a walled house in Dhaka, at night on the dark theme and by day on the light one.
 * A street lamp lights the gate, three cameras sweep their view cones, and a visitor walks in.
 * When the visitor steps onto the side walkway the zone turns red.
 *
 * Scrolling drives one camera move: from a wide view above the compound down into the gate camera.
 * The parent passes scroll progress in a ref (0 to 1), so scrolling never re-renders React.
 *
 * Kept cheap: about 60 meshes, Lambert materials, no shadows, no post-processing, dpr capped,
 * and the render loop stops when the hero is off-screen or the tab is hidden.
 */
import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Palette = {
  sky: string; ground: string; lawn: string; path: string; road: string; wall: string; wallTop: string; house: string; roof: string;
  window: string; tree: string; trunk: string; person: string; pole: string; lamp: string; lampOn: boolean; cone: string;
  coneAdd: boolean; coneOpacity: number; zone: string; zoneEdge: string; zoneOpacity: number; alert: string; box: string;
};

/** Night: dark ground, lit windows, a street lamp, additive light cones. */
const NIGHT: Palette = {
  sky: "#080c12", ground: "#1a2431", lawn: "#1c3125", path: "#2b3747", road: "#0c1219", wall: "#46566b", wallTop: "#5b6d84",
  house: "#5a6b82", roof: "#28323f", window: "#ffb24a", tree: "#24412f", trunk: "#3a3026", person: "#a9b6c6", pole: "#5b6878",
  lamp: "#ffb24a", lampOn: true, cone: "#c8f03c", coneAdd: true, coneOpacity: 0.09, zone: "#c8f03c", zoneEdge: "#c8f03c",
  zoneOpacity: 0.16, alert: "#f0625a", box: "#c8f03c",
};

/** Day: the portfolio's pale sky palette, white house, navy roof, blue camera cones. */
const DAY: Palette = {
  sky: "#eef6fc", ground: "#dbe8f4", lawn: "#cfe5d6", path: "#c3d3e4", road: "#cad6e3", wall: "#aebfd3", wallTop: "#8ea3bd",
  house: "#ffffff", roof: "#26365c", window: "#9fc3e6", tree: "#8fbf9e", trunk: "#8a7a66", person: "#0b1229", pole: "#55688a",
  lamp: "#d8e3ee", lampOn: false, cone: "#1f74b4", coneAdd: false, coneOpacity: 0.1, zone: "#d9f24a", zoneEdge: "#5f7d00",
  zoneOpacity: 0.55, alert: "#d23a32", box: "#4d6b00",
};

const Pal = createContext<Palette>(NIGHT);

/** Walkway zone on the ground, as [x, z] corners. */
const ZONE: [number, number][] = [[3.1, -3.6], [5.5, -3.6], [5.5, 0.6], [3.1, 0.6]];

/** The visitor's loop: in at the gate, round the house onto the walkway, and back out. */
const ROUTE = new THREE.CatmullRomCurve3(
  [
    [0, 7.5], [0, 4.6], [0.6, 2.4], [2.4, 1.6], [4.2, 0.2], [4.4, -1.6], [4.3, -2.6],
    [4.1, -1.2], [3.2, 1.6], [1.2, 2.6], [0.2, 4.6], [-0.1, 7.5],
  ].map(([x, z]) => new THREE.Vector3(x, 0, z)),
  true,
  "centripetal",
);
const LOOP_SECONDS = 16;
/** Where on the loop the visitor stands deepest in the walkway zone. */
const IN_ZONE_T = 0.5;

/** The compound is drawn shifted by this much, so the house sits in the middle of the frame. */
const OFFSET = new THREE.Vector3(-0.4, 0, 0.4);

/** Camera move. Wide and high at the top of the page, inside the gate camera at the end. */
const START_POS = new THREE.Vector3(17.5, 14, 19);
const START_LOOK = new THREE.Vector3(0.2, -1.4, 1.2);
const END_POS = new THREE.Vector3(2.1, 2.35, 6.2).add(OFFSET);
const END_LOOK = new THREE.Vector3(4.3, 0.55, -1.6).add(OFFSET);

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function inside([x, z]: [number, number], poly: [number, number][]) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}

function Block({ pos, size, color }: { pos: [number, number, number]; size: [number, number, number]; color: string }) {
  return (
    <mesh position={[pos[0], pos[1] + size[1] / 2, pos[2]]}>
      <boxGeometry args={size} />
      <meshLambertMaterial color={color} />
    </mesh>
  );
}

/** A lit window: a flat warm panel just in front of the wall. */
function Window({ pos, size, rotY = 0 }: { pos: [number, number, number]; size: [number, number]; rotY?: number }) {
  const C = useContext(Pal);
  return (
    <mesh position={pos} rotation={[0, rotY, 0]}>
      <planeGeometry args={size} />
      <meshBasicMaterial color={C.window} toneMapped={false} />
    </mesh>
  );
}

function Tree({ x, z, s = 1 }: { x: number; z: number; s?: number }) {
  const C = useContext(Pal);
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.08, 0.11, 0.9, 6]} /><meshLambertMaterial color={C.trunk} /></mesh>
      <mesh position={[0, 1.35, 0]}><icosahedronGeometry args={[0.75, 0]} /><meshLambertMaterial color={C.tree} flatShading /></mesh>
    </group>
  );
}

/** Street lamp at the gate: a pole, a warm bulb and a real point light. */
function StreetLamp({ x, z }: { x: number; z: number }) {
  const C = useContext(Pal);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.04, 0.06, 3.2, 6]} /><meshLambertMaterial color={C.pole} /></mesh>
      <mesh position={[0.32, 3.18, 0]}><boxGeometry args={[0.7, 0.06, 0.08]} /><meshLambertMaterial color={C.pole} /></mesh>
      <mesh position={[0.62, 3.08, 0]}><sphereGeometry args={[0.11, 12, 8]} /><meshBasicMaterial color={C.lamp} toneMapped={false} /></mesh>
      {C.lampOn && <pointLight position={[0.62, 2.95, 0]} color={C.lamp} intensity={60} distance={13} decay={1.5} />}
    </group>
  );
}

/** A CCTV camera on a pole with its field of view. The cone sweeps slowly unless `still`. */
function CameraPole({ x, z, height = 2.4, yaw, pitch = 0.62, sweep = 0.32, speed = 0.5, phase = 0, animate, hideRef }: {
  x: number; z: number; height?: number; yaw: number; pitch?: number; sweep?: number; speed?: number; phase?: number;
  animate: boolean; hideRef?: React.RefObject<number>;
}) {
  const C = useContext(Pal);
  const head = useRef<THREE.Group>(null);
  const cone = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (!head.current) return;
    // The gate camera stops sweeping as the view settles into it.
    const settle = hideRef ? smooth(0.45, 0.85, hideRef.current) : 0;
    const swing = animate ? Math.sin(clock.elapsedTime * speed + phase) * sweep : 0;
    head.current.rotation.y = yaw + swing * (1 - settle);
    if (cone.current) cone.current.opacity = C.coneOpacity * (1 - settle);
  });
  const reach = 4.8;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height / 2, 0]}><cylinderGeometry args={[0.045, 0.06, height, 6]} /><meshLambertMaterial color={C.pole} /></mesh>
      <group ref={head} position={[0, height, 0]} rotation={[0, yaw, 0, "YXZ"]}>
        <group rotation={[pitch, 0, 0]}>
          <mesh position={[0, 0, 0.12]}><boxGeometry args={[0.18, 0.16, 0.42]} /><meshLambertMaterial color="#d7dee7" /></mesh>
          <mesh position={[0, 0, 0.34]}><circleGeometry args={[0.05, 12]} /><meshBasicMaterial color={C.alert} toneMapped={false} /></mesh>
          <mesh position={[0, 0, reach / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[1.8, reach, 32, 1, true]} />
            <meshBasicMaterial ref={cone} color={C.cone} transparent opacity={C.coneOpacity} depthWrite={false} side={THREE.DoubleSide}
              blending={C.coneAdd ? THREE.AdditiveBlending : THREE.NormalBlending} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Zone({ alertRef }: { alertRef: React.RefObject<boolean> }) {
  const C = useContext(Pal);
  const fill = useRef<THREE.MeshBasicMaterial>(null);
  const edge = useRef<THREE.LineBasicMaterial>(null);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    ZONE.forEach(([x, z], i) => (i === 0 ? s.moveTo(x, -z) : s.lineTo(x, -z)));
    s.closePath();
    return s;
  }, []);
  const outline = useMemo(() => new Float32Array(ZONE.flatMap(([x, z]) => [x, 0.03, z])), []);
  const red = useMemo(() => new THREE.Color(C.alert), [C]);
  const lime = useMemo(() => new THREE.Color(C.zone), [C]);
  const edgeColor = useMemo(() => new THREE.Color(C.zoneEdge), [C]);

  useFrame(({ clock }) => {
    const on = alertRef.current;
    const pulse = on ? 0.3 + Math.sin(clock.elapsedTime * 6) * 0.08 : C.zoneOpacity;
    if (fill.current) { fill.current.color.copy(on ? red : lime); fill.current.opacity = pulse; }
    edge.current?.color.copy(on ? red : edgeColor);
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <shapeGeometry args={[shape]} />
        <meshBasicMaterial ref={fill} color={C.zone} transparent opacity={C.zoneOpacity} depthWrite={false} toneMapped={false} />
      </mesh>
      <lineLoop>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[outline, 3]} /></bufferGeometry>
        <lineBasicMaterial ref={edge} color={C.zoneEdge} toneMapped={false} />
      </lineLoop>
    </group>
  );
}

function Visitor({ animate, progress, alertRef, onAlert }: {
  animate: boolean;
  progress: React.RefObject<number>;
  alertRef: React.RefObject<boolean>;
  onAlert: (inZone: boolean) => void;
}) {
  const C = useContext(Pal);
  const body = useRef<THREE.Group>(null);
  const t = useRef(animate ? 0.06 : IN_ZONE_T);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const ahead = useMemo(() => new THREE.Vector3(), []);
  const box = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.72, 1.3, 0.72)), []);
  useEffect(() => () => box.dispose(), [box]);

  useFrame((_, dt) => {
    if (!body.current) return;
    const step = Math.min(dt, 0.05) / LOOP_SECONDS;
    if (!animate) t.current = IN_ZONE_T;
    else if (progress.current > 0.3) {
      // Once the camera starts moving in, walk the visitor to the walkway and keep them there.
      const gap = (IN_ZONE_T - t.current + 1) % 1;
      t.current = gap < 0.004 ? IN_ZONE_T : (t.current + Math.min(gap, step * 2.2)) % 1;
    } else {
      // Linger on the walkway for a moment, the way a real intruder would.
      const slow = t.current > 0.43 && t.current < 0.57 ? 0.25 : 1;
      t.current = (t.current + step * slow) % 1;
    }
    ROUTE.getPointAt(t.current, tmp);
    ROUTE.getPointAt((t.current + 0.004) % 1, ahead);
    body.current.position.set(tmp.x, 0, tmp.z);
    body.current.lookAt(ahead.x, 0, ahead.z);
    const now = inside([tmp.x, tmp.z], ZONE);
    if (now !== alertRef.current) {
      alertRef.current = now;
      onAlert(now);
    }
  });

  return (
    <group ref={body}>
      <mesh position={[0, 0.55, 0]}><capsuleGeometry args={[0.17, 0.62, 4, 10]} /><meshLambertMaterial color={C.person} /></mesh>
      <mesh position={[0, 1.14, 0]}><sphereGeometry args={[0.13, 12, 10]} /><meshLambertMaterial color={C.person} /></mesh>
      <lineSegments geometry={box} position={[0, 0.68, 0]}><lineBasicMaterial color={C.box} toneMapped={false} /></lineSegments>
    </group>
  );
}

const POS = new THREE.Vector3();
const LOOK = new THREE.Vector3();

/** Moves the camera along the scroll path, with a slow drift so the wide view never looks frozen. */
function CameraRig({ progress, animate, camAt }: { progress: React.RefObject<number>; animate: boolean; camAt?: number }) {
  const eased = useRef(camAt ?? progress.current);

  useFrame((state, dt) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    // Ease toward the scroll position so a wheel step glides instead of jumping.
    eased.current += ((camAt ?? progress.current) - eased.current) * Math.min(1, dt * 6);
    const p = smooth(0.12, 0.92, eased.current);
    // Narrow screens need the wide view further back to fit the compound.
    const back = state.size.width < state.size.height ? 1.45 : 1;
    POS.copy(START_POS).multiplyScalar(back).lerp(END_POS, p);
    LOOK.copy(START_LOOK).lerp(END_LOOK, p);
    if (animate) {
      const drift = (1 - p) * 0.9;
      POS.x += Math.sin(state.clock.elapsedTime * 0.12) * drift;
      POS.z += Math.cos(state.clock.elapsedTime * 0.12) * drift;
    }
    camera.position.copy(POS);
    // On landscape screens the headline sits bottom-left, so the wide view slides right and up.
    const wide = state.size.width > state.size.height * 1.2;
    camera.filmOffset = wide ? -5 * (1 - p) : 0;
    camera.fov = THREE.MathUtils.lerp(34, 58, p);
    camera.updateProjectionMatrix();
    camera.lookAt(LOOK);
  });
  return null;
}

function Compound({ animate, simple, progress, onAlert }: {
  animate: boolean; simple: boolean; progress: React.RefObject<number>; onAlert: (inZone: boolean) => void;
}) {
  const C = useContext(Pal);
  const alertRef = useRef(false);
  return (
    <group position={OFFSET.toArray()}>
      {/* Ground, lawn and paths */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshLambertMaterial color={C.ground} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.6, 0.005, 3.6]}><planeGeometry args={[6.2, 4.6]} /><meshLambertMaterial color={C.lawn} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.01, 4.6]}><planeGeometry args={[1.4, 5]} /><meshLambertMaterial color={C.path} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.5]} position={[2.2, 0.01, 1.9]}><planeGeometry args={[1.3, 3.4]} /><meshLambertMaterial color={C.path} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 10.2]}><planeGeometry args={[60, 4.2]} /><meshLambertMaterial color={C.road} /></mesh>

      {/* Boundary wall with the gate gap at the front */}
      <Block pos={[0, 0, -7]} size={[15, 1.1, 0.22]} color={C.wall} />
      <Block pos={[-7.5, 0, 0]} size={[0.22, 1.1, 14]} color={C.wall} />
      <Block pos={[7.5, 0, 0]} size={[0.22, 1.1, 14]} color={C.wall} />
      <Block pos={[-4.3, 0, 7]} size={[6.4, 1.1, 0.22]} color={C.wall} />
      <Block pos={[4.3, 0, 7]} size={[6.4, 1.1, 0.22]} color={C.wall} />
      <Block pos={[-1.15, 0, 7]} size={[0.38, 1.5, 0.38]} color={C.wallTop} />
      <Block pos={[1.15, 0, 7]} size={[0.38, 1.5, 0.38]} color={C.wallTop} />

      {/* House with lit windows, and the garage */}
      <Block pos={[-1.4, 0, -2.6]} size={[5.6, 2.6, 4.4]} color={C.house} />
      <Block pos={[-1.4, 2.6, -2.6]} size={[5.8, 0.18, 4.6]} color={C.roof} />
      <Block pos={[-0.4, 2.78, -3.2]} size={[1.2, 0.7, 1.2]} color={C.house} />
      <Window pos={[-2.9, 1.5, -0.39]} size={[0.8, 0.9]} />
      <Window pos={[0.2, 1.5, -0.39]} size={[0.8, 0.9]} />
      {!simple && <Window pos={[1.31, 1.5, -2.2]} size={[0.9, 0.9]} rotY={Math.PI / 2} />}
      <Block pos={[-5.3, 0, 1.2]} size={[2.6, 1.6, 3]} color={C.house} />
      <Block pos={[-5.3, 1.6, 1.2]} size={[2.7, 0.12, 3.1]} color={C.roof} />

      {!simple && (
        <>
          <Tree x={-6.4} z={-5.6} s={1.1} />
          <Tree x={6.3} z={5.4} />
          <Tree x={-2.6} z={5.6} s={0.85} />
          <Tree x={6.4} z={-5.8} s={0.9} />
          <Tree x={-6.2} z={-1.8} s={0.8} />
        </>
      )}

      <StreetLamp x={2.2} z={8.1} />
      <Zone alertRef={alertRef} />
      <Visitor animate={animate} progress={progress} alertRef={alertRef} onAlert={onAlert} />

      <CameraPole x={6.6} z={-6.2} yaw={-0.72} animate={animate} />
      <CameraPole x={2.1} z={6.4} yaw={Math.PI - 0.15} sweep={0.4} speed={0.42} phase={1.7} animate={animate} hideRef={progress} />
      {!simple && <CameraPole x={1.2} z={-4.7} height={2.9} yaw={Math.PI / 2 + 0.25} pitch={0.75} sweep={0.25} phase={3} animate={animate} />}
    </group>
  );
}

export default function NightScene({ day = false, camAt, animate, active, simple, progress, onAlert }: {
  day?: boolean;
  /** Holds the camera at one point of the scroll path (used on the sign-in pages). */
  camAt?: number;
  animate: boolean;
  active: boolean;
  simple: boolean;
  progress: React.RefObject<number>;
  onAlert: (inZone: boolean) => void;
}) {
  const C = day ? DAY : NIGHT;
  return (
    <Canvas
      dpr={simple ? [1, 1.25] : [1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: START_POS.toArray(), fov: 34, near: 0.1, far: 120 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Pal.Provider value={C}>
        <color attach="background" args={[C.sky]} />
        <fog attach="fog" args={[C.sky, 22, 52]} />
        <CameraRig progress={progress} animate={animate} camAt={camAt} />
        {day ? (
          <>
            <hemisphereLight args={["#ffffff", "#9fb0c8", 2.1]} />
            <directionalLight position={[7, 13, 5]} intensity={2.4} color="#fff6e8" />
            <directionalLight position={[-9, 6, -7]} intensity={0.6} color="#cfe2f5" />
          </>
        ) : (
          <>
            <hemisphereLight args={["#5d7ba6", "#0a0e14", 2.4]} />
            <directionalLight position={[-8, 14, -6]} intensity={1.6} color="#9db8dc" />
            <directionalLight position={[10, 8, 12]} intensity={0.5} color="#6d84a8" />
          </>
        )}
        <Compound animate={animate} simple={simple} progress={progress} onAlert={onAlert} />
      </Pal.Provider>
    </Canvas>
  );
}
