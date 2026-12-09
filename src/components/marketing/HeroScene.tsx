"use client";

/**
 * The landing hero: a small compound seen from above. Cameras sweep their view cones,
 * a person walks in from the gate, and the walkway zone turns red when they step inside.
 * Kept light on purpose: about 40 meshes, cheap Lambert materials, no shadows, no post-processing.
 */
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const COLORS = {
  ground: "#e3ebf4",
  lawn: "#d3e3d4",
  wall: "#b9c7d8",
  house: "#fbfcfe",
  roof: "#33445c",
  path: "#cbd6e3",
  tree: "#8fb59a",
  trunk: "#8a7a66",
  person: "#0e1a2b",
  pole: "#5a6b82",
  cone: "#9cc21f",
  zone: "#c8f03c",
  zoneEdge: "#6f8f0b",
  alert: "#d23a32",
  box: "#5f7d00",
};

/** Walkway zone on the ground, as [x, z] corners. */
const ZONE: [number, number][] = [[3.1, -3.6], [5.5, -3.6], [5.5, 0.6], [3.1, 0.6]];

/** The visitor's loop: gate, front path, round the house onto the walkway, a pause, and back out. */
const ROUTE = new THREE.CatmullRomCurve3(
  [
    [0, 7.5], [0, 4.6], [0.6, 2.4], [2.4, 1.6], [4.2, 0.2], [4.4, -1.6], [4.3, -2.6],
    [4.1, -1.2], [3.2, 1.6], [1.2, 2.6], [0.2, 4.6], [-0.1, 7.5],
  ].map(([x, z]) => new THREE.Vector3(x, 0, z)),
  true,
  "centripetal",
);
const LOOP_SECONDS = 14;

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

function Tree({ x, z, s = 1 }: { x: number; z: number; s?: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.08, 0.1, 0.7, 6]} /><meshLambertMaterial color={COLORS.trunk} /></mesh>
      <mesh position={[0, 1.05, 0]}><icosahedronGeometry args={[0.55, 0]} /><meshLambertMaterial color={COLORS.tree} flatShading /></mesh>
    </group>
  );
}

/** A CCTV camera on a pole with its field of view. The cone sweeps slowly left and right. */
function CameraPole({ x, z, height = 2.4, yaw, pitch = 0.62, sweep = 0.32, speed = 0.5, phase = 0, animate }: {
  x: number; z: number; height?: number; yaw: number; pitch?: number; sweep?: number; speed?: number; phase?: number; animate: boolean;
}) {
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!head.current || !animate) return;
    head.current.rotation.y = yaw + Math.sin(clock.elapsedTime * speed + phase) * sweep;
  });
  const reach = 4.6;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height / 2, 0]}><cylinderGeometry args={[0.05, 0.06, height, 6]} /><meshLambertMaterial color={COLORS.pole} /></mesh>
      <group ref={head} position={[0, height, 0]} rotation={[0, yaw, 0, "YXZ"]}>
        <group rotation={[pitch, 0, 0]}>
          <mesh position={[0, 0, 0.12]}><boxGeometry args={[0.18, 0.16, 0.42]} /><meshLambertMaterial color={COLORS.person} /></mesh>
          <mesh position={[0, 0, reach / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[1.7, reach, 28, 1, true]} />
            <meshBasicMaterial color={COLORS.cone} transparent opacity={0.11} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Zone({ alertRef }: { alertRef: React.MutableRefObject<boolean> }) {
  const fill = useRef<THREE.MeshBasicMaterial>(null);
  const edge = useRef<THREE.LineBasicMaterial>(null);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    ZONE.forEach(([x, z], i) => (i === 0 ? s.moveTo(x, -z) : s.lineTo(x, -z)));
    s.closePath();
    return s;
  }, []);
  const outline = useMemo(() => new Float32Array(ZONE.flatMap(([x, z]) => [x, 0.03, z])), []);
  const red = useMemo(() => new THREE.Color(COLORS.alert), []);
  const lime = useMemo(() => new THREE.Color(COLORS.zone), []);
  const olive = useMemo(() => new THREE.Color(COLORS.zoneEdge), []);

  useFrame(() => {
    const on = alertRef.current;
    fill.current?.color.copy(on ? red : lime);
    if (fill.current) fill.current.opacity = on ? 0.38 : 0.5;
    edge.current?.color.copy(on ? red : olive);
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <shapeGeometry args={[shape]} />
        <meshBasicMaterial ref={fill} color={COLORS.zone} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <lineLoop>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[outline, 3]} /></bufferGeometry>
        <lineBasicMaterial ref={edge} color={COLORS.zoneEdge} />
      </lineLoop>
    </group>
  );
}

function Visitor({ animate, alertRef, onAlert }: {
  animate: boolean;
  alertRef: React.MutableRefObject<boolean>;
  onAlert: (inZone: boolean) => void;
}) {
  const body = useRef<THREE.Group>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const ahead = useMemo(() => new THREE.Vector3(), []);
  const box = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.7, 1.25, 0.7)), []);
  useEffect(() => () => box.dispose(), [box]);

  useFrame(({ clock }) => {
    if (!body.current) return;
    // With reduced motion the visitor stands still inside the zone.
    const raw = animate ? (clock.elapsedTime / LOOP_SECONDS) % 1 : 0.5;
    // Linger on the walkway for a moment, the way a real intruder would.
    const t = raw > 0.42 && raw < 0.58 ? 0.5 + (raw - 0.5) * 0.15 : raw;
    ROUTE.getPointAt(t, tmp);
    ROUTE.getPointAt((t + 0.004) % 1, ahead);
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
      <mesh position={[0, 0.55, 0]}><capsuleGeometry args={[0.17, 0.62, 4, 10]} /><meshLambertMaterial color={COLORS.person} /></mesh>
      <mesh position={[0, 1.12, 0]}><sphereGeometry args={[0.13, 12, 10]} /><meshLambertMaterial color={COLORS.person} /></mesh>
      <lineSegments geometry={box} position={[0, 0.66, 0]}><lineBasicMaterial color={COLORS.box} /></lineSegments>
    </group>
  );
}

/** Keeps the whole compound in frame at any aspect ratio. */
function FitCamera() {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  useEffect(() => {
    const cam = get().camera as THREE.OrthographicCamera;
    cam.zoom = Math.min(size.width / 23, size.height / 17.5);
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
  }, [get, size]);
  return null;
}

function Compound({ animate, simple, onAlert }: { animate: boolean; simple: boolean; onAlert: (inZone: boolean) => void }) {
  const alertRef = useRef(false);
  return (
    <group position={[-0.4, 0, 0.4]}>
      {/* Ground, lawn and paths */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[15, 14]} /><meshLambertMaterial color={COLORS.ground} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.6, 0.005, 3.6]}><planeGeometry args={[6.2, 4.6]} /><meshLambertMaterial color={COLORS.lawn} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.01, 4.6]}><planeGeometry args={[1.4, 5]} /><meshLambertMaterial color={COLORS.path} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.5]} position={[2.2, 0.01, 1.9]}><planeGeometry args={[1.3, 3.4]} /><meshLambertMaterial color={COLORS.path} /></mesh>

      {/* Boundary wall with the gate gap at the front */}
      <Block pos={[0, 0, -7]} size={[15, 0.9, 0.2]} color={COLORS.wall} />
      <Block pos={[-7.5, 0, 0]} size={[0.2, 0.9, 14]} color={COLORS.wall} />
      <Block pos={[7.5, 0, 0]} size={[0.2, 0.9, 14]} color={COLORS.wall} />
      <Block pos={[-4.3, 0, 7]} size={[6.4, 0.9, 0.2]} color={COLORS.wall} />
      <Block pos={[4.3, 0, 7]} size={[6.4, 0.9, 0.2]} color={COLORS.wall} />
      <Block pos={[-1.15, 0, 7]} size={[0.35, 1.3, 0.35]} color={COLORS.roof} />
      <Block pos={[1.15, 0, 7]} size={[0.35, 1.3, 0.35]} color={COLORS.roof} />

      {/* House and garage */}
      <Block pos={[-1.4, 0, -2.6]} size={[5.6, 2.6, 4.4]} color={COLORS.house} />
      <Block pos={[-1.4, 2.6, -2.6]} size={[5.8, 0.18, 4.6]} color={COLORS.roof} />
      <Block pos={[-0.4, 2.78, -3.2]} size={[1.2, 0.7, 1.2]} color={COLORS.house} />
      <Block pos={[-5.3, 0, 1.2]} size={[2.6, 1.6, 3]} color={COLORS.house} />
      <Block pos={[-5.3, 1.6, 1.2]} size={[2.7, 0.12, 3.1]} color={COLORS.roof} />

      {!simple && (
        <>
          <Tree x={-6.4} z={-5.6} s={1.1} />
          <Tree x={6.3} z={5.4} />
          <Tree x={-2.6} z={5.6} s={0.85} />
          <Tree x={6.4} z={-5.8} s={0.9} />
        </>
      )}

      <Zone alertRef={alertRef} />
      <Visitor animate={animate} alertRef={alertRef} onAlert={onAlert} />

      <CameraPole x={6.6} z={-6.2} yaw={-0.72} animate={animate} />
      <CameraPole x={2.1} z={6.4} yaw={Math.PI - 0.15} sweep={0.4} speed={0.42} phase={1.7} animate={animate} />
      {!simple && <CameraPole x={1.2} z={-4.7} height={2.9} yaw={Math.PI / 2 + 0.25} pitch={0.75} sweep={0.25} phase={3} animate={animate} />}
    </group>
  );
}

export default function HeroScene({ animate, active, simple, onAlert }: {
  animate: boolean;
  active: boolean;
  simple: boolean;
  onAlert: (inZone: boolean) => void;
}) {
  return (
    <Canvas
      dpr={simple ? [1, 1.25] : [1, 1.5]}
      frameloop={animate && active ? "always" : "demand"}
      orthographic
      camera={{ position: [11, 11.5, 13], near: 0.1, far: 100, zoom: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden
    >
      <FitCamera />
      <ambientLight intensity={1.6} />
      <directionalLight position={[6, 12, 4]} intensity={1.5} />
      <directionalLight position={[-8, 6, -6]} intensity={0.35} />
      <Compound animate={animate} simple={simple} onAlert={onAlert} />
    </Canvas>
  );
}
