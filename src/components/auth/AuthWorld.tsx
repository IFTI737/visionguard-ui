"use client";

/**
 * The sign-in background: one big CCTV camera on a pole above a dotted floor.
 * The camera head follows the pointer, people walk across the floor, and anyone inside
 * the camera's view gets a detection box. A radar ring pulses from the pole.
 *
 * The rig stands on the side opposite the form. When the page switches between log in and
 * register, the rig glides across and the floor slides the other way, so the change reads as depth.
 *
 * Cheap on purpose: one Points floor, ~30 meshes, Lambert materials, no shadows, dpr capped,
 * and the loop stops when the tab is hidden.
 */
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Pal = {
  bg: string; dot: string; body: string; trim: string; lens: string; pole: string; cone: string; coneAdd: boolean;
  coneOpacity: number; ring: string; person: string; box: string;
};
const NIGHT: Pal = {
  bg: "#080c12", dot: "#3a4a5e", body: "#dfe6ee", trim: "#1c2633", lens: "#0b1229", pole: "#3a4658", cone: "#c8f03c",
  coneAdd: true, coneOpacity: 0.07, ring: "#c8f03c", person: "#8f9db0", box: "#c8f03c",
};
const DAY: Pal = {
  bg: "#eef6fc", dot: "#a9bdd4", body: "#ffffff", trim: "#26365c", lens: "#0b1229", pole: "#8ea3bd", cone: "#1f74b4",
  coneAdd: false, coneOpacity: 0.09, ring: "#1f74b4", person: "#55688a", box: "#4d6b00",
};

const REACH = 9;
const CONE_R = 2.6;
const HALF_ANGLE = Math.atan(CONE_R / REACH);
const POLE_H = 3.6;
const WALKERS = 9;

/** Pointer position on screen, -1..1, shared by the rig. Null until the pointer moves. */
const pointer = { x: 0, y: 0, moved: false };

function Floor({ pal }: { pal: Pal }) {
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (let x = -16; x <= 16; x += 0.7) for (let z = -16; z <= 4; z += 0.7) pts.push(x, 0, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <points geometry={geo}>
      <pointsMaterial color={pal.dot} size={0.07} sizeAttenuation transparent opacity={0.9} />
    </points>
  );
}

type Walker = { x: number; z: number; dx: number; dz: number; speed: number };

function seedWalkers(): Walker[] {
  // Fixed seed so the scene looks the same on every visit.
  let s = 7;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: WALKERS }, () => {
    const a = rnd() * Math.PI * 2;
    return { x: (rnd() - 0.5) * 20, z: -12 + rnd() * 9, dx: Math.cos(a), dz: Math.sin(a), speed: 0.6 + rnd() * 0.7 };
  });
}

/** Walker positions live outside React: they change every frame and only three.js reads them. */
const walkers = seedWalkers();

function People({ pal, animate, headRef }: { pal: Pal; animate: boolean; headRef: React.RefObject<THREE.Group | null> }) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const boxes = useRef<(THREE.LineSegments | null)[]>([]);
  const boxGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.75, 1.35, 0.75)), []);
  useEffect(() => () => boxGeo.dispose(), [boxGeo]);
  const head = useMemo(() => new THREE.Vector3(), []);
  const fwd = useMemo(() => new THREE.Vector3(), []);
  const to = useMemo(() => new THREE.Vector3(), []);
  const parent = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const step = animate ? Math.min(dt, 0.05) : 0;
    const h = headRef.current;
    if (h) {
      h.getWorldPosition(head);
      h.getWorldDirection(fwd); // +z of the head, which is where the lens points
    }
    walkers.forEach((w, i) => {
      w.x += w.dx * w.speed * step;
      w.z += w.dz * w.speed * step;
      // Walk back in when leaving the floor.
      if (w.x < -12 || w.x > 12) w.dx *= -1;
      if (w.z < -13 || w.z > -2) w.dz *= -1;
      const g = groups.current[i];
      if (!g) return;
      g.position.set(w.x, 0, w.z);
      g.rotation.y = Math.atan2(w.dx, w.dz);
      // In view: inside the cone's angle and within its reach.
      g.parent?.getWorldPosition(parent);
      to.set(w.x + parent.x, 0.7, w.z + parent.z).sub(head);
      const seen = !!h && to.length() < REACH + 1.5 && to.angleTo(fwd) < HALF_ANGLE * 1.05;
      const b = boxes.current[i];
      if (b) b.visible = seen;
    });
  });

  return (
    <>
      {walkers.map((_, i) => (
        <group key={i} ref={(el) => { groups.current[i] = el; }}>
          <mesh position={[0, 0.55, 0]}><capsuleGeometry args={[0.17, 0.62, 4, 10]} /><meshLambertMaterial color={pal.person} /></mesh>
          <mesh position={[0, 1.13, 0]}><sphereGeometry args={[0.13, 12, 10]} /><meshLambertMaterial color={pal.person} /></mesh>
          <lineSegments ref={(el) => { boxes.current[i] = el; }} geometry={boxGeo} position={[0, 0.68, 0]} visible={false}>
            <lineBasicMaterial color={pal.box} toneMapped={false} />
          </lineSegments>
        </group>
      ))}
    </>
  );
}

/** Expanding ring on the floor around the pole, like a radar ping. */
function Ping({ pal, animate }: { pal: Pal; animate: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (!mesh.current || !mat.current) return;
    const t = animate ? (clock.elapsedTime % 3.2) / 3.2 : 0.4;
    mesh.current.scale.setScalar(0.5 + t * 9);
    mat.current.opacity = (1 - t) * 0.35;
  });
  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      <ringGeometry args={[0.96, 1, 72]} />
      <meshBasicMaterial ref={mat} color={pal.ring} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

const AIM = new THREE.Vector3();
const RAY = new THREE.Raycaster();
const FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const NDC = new THREE.Vector2();

/** The CCTV camera on its pole. The head turns toward the point on the floor under the pointer. */
function Rig({ pal, animate, side, headRef }: {
  pal: Pal; animate: boolean; side: -1 | 1; headRef: React.RefObject<THREE.Group | null>;
}) {
  const rig = useRef<THREE.Group>(null);
  const world = useRef<THREE.Group>(null);
  const aim = useMemo(() => new THREE.Vector3(0, 0, -8), []);

  useFrame((state, dt) => {
    const k = Math.min(1, dt * 2.6);
    const wide = state.size.width > state.size.height;
    // Rig on the side away from the form; the floor drifts the opposite way.
    const rigX = wide ? side * 5.6 : 0;
    if (rig.current) {
      const before = rig.current.position.x;
      rig.current.position.x += (rigX - before) * k;
      const v = (rig.current.position.x - before) / Math.max(dt, 1e-3);
      // Lean into the move a little, so the slide reads as a physical thing.
      rig.current.rotation.z += (-v * 0.018 - rig.current.rotation.z) * Math.min(1, dt * 8);
      rig.current.rotation.y += (-side * 0.35 - rig.current.rotation.y) * k;
    }
    if (world.current) world.current.position.x += (-side * 1.2 - world.current.position.x) * k;

    // Where to look: the pointer on the floor, or a slow wander when the pointer has not moved.
    if (pointer.moved) {
      NDC.set(pointer.x, pointer.y);
      RAY.setFromCamera(NDC, state.camera);
      if (RAY.ray.intersectPlane(FLOOR, AIM)) {
        // Keep the aim on the far floor, so the lens always faces the viewer a little.
        AIM.z = Math.min(AIM.z, -2);
        aim.lerp(AIM, Math.min(1, dt * 4));
      }
    } else if (animate) {
      const t = state.clock.elapsedTime * 0.35;
      AIM.set(Math.sin(t) * 6, 0, -7 + Math.cos(t * 1.3) * 3);
      aim.lerp(AIM, Math.min(1, dt * 2));
    }
    headRef.current?.lookAt(aim);
  });

  return (
    <>
      <group ref={world}>
        <Floor pal={pal} />
        <People pal={pal} animate={animate} headRef={headRef} />
      </group>
      <group ref={rig} position={[side * 5.6, 0, -6]}>
        <Ping pal={pal} animate={animate} />
        <mesh position={[0, POLE_H / 2, 0]}><cylinderGeometry args={[0.08, 0.11, POLE_H, 10]} /><meshLambertMaterial color={pal.pole} /></mesh>
        <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.32, 0.36, 0.12, 20]} /><meshLambertMaterial color={pal.pole} /></mesh>
        <group ref={headRef} position={[0, POLE_H + 0.15, 0]}>
          {/* housing, sun hood, lens and the red recording light */}
          <mesh position={[0, 0, 0.1]}><boxGeometry args={[0.62, 0.5, 1.35]} /><meshLambertMaterial color={pal.body} emissive={pal.trim} emissiveIntensity={0.35} /></mesh>
          <mesh position={[0, 0.29, 0.22]}><boxGeometry args={[0.7, 0.05, 1.55]} /><meshLambertMaterial color={pal.body} /></mesh>
          <mesh position={[0, 0, 0.78]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.22, 0.24, 0.08, 24]} /><meshBasicMaterial color={pal.cone} toneMapped={false} /></mesh>
          <mesh position={[0, 0, 0.815]}><circleGeometry args={[0.15, 24]} /><meshBasicMaterial color={pal.lens} /></mesh>
          <mesh position={[0.21, -0.14, 0.78]}><circleGeometry args={[0.035, 12]} /><meshBasicMaterial color="#f0625a" toneMapped={false} /></mesh>
          <mesh position={[0, 0, 0.8 + REACH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[CONE_R, REACH, 40, 1, true]} />
            <meshBasicMaterial color={pal.cone} transparent opacity={pal.coneOpacity} depthWrite={false} side={THREE.DoubleSide}
              blending={pal.coneAdd ? THREE.AdditiveBlending : THREE.NormalBlending} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </>
  );
}

function Scene({ day, side, animate }: { day: boolean; side: -1 | 1; animate: boolean }) {
  const pal = day ? DAY : NIGHT;
  const head = useRef<THREE.Group>(null);
  return (
    <>
      <color attach="background" args={[pal.bg]} />
      <fog attach="fog" args={[pal.bg, 11, 24]} />
      {day ? (
        <>
          <hemisphereLight args={["#ffffff", "#9fb0c8", 2.2]} />
          <directionalLight position={[6, 10, 6]} intensity={2.2} color="#fff6e8" />
        </>
      ) : (
        <>
          <hemisphereLight args={["#5d7ba6", "#0a0e14", 2.2]} />
          <directionalLight position={[-6, 10, 4]} intensity={1.6} color="#9db8dc" />
        </>
      )}
      <Rig pal={pal} animate={animate} side={side} headRef={head} />
    </>
  );
}

export default function AuthWorld({ day, side, animate, active }: { day: boolean; side: -1 | 1; animate: boolean; active: boolean }) {
  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.moved = true;
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 6.5, 11], fov: 40, near: 0.1, far: 80 }}
      onCreated={({ camera }) => camera.lookAt(0, 1.2, -6)}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Scene day={day} side={side} animate={animate} />
    </Canvas>
  );
}
