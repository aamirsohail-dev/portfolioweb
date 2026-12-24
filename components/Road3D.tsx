"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, useTexture } from "@react-three/drei";
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { projects } from "@/lib/data";
import Car, { type CarParts } from "./road/Car";
import City from "./road/City";
import { at, headingAt, LENGTH, rightOf, skies, type Sky } from "./road/route";

/** Sky gradient and soft studio reflections for paint and glass. */
function Atmosphere({ sky }: { sky: Sky }) {
  const { scene, gl } = useThree();
  useEffect(() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 512;
    const g = c.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, sky.top); grad.addColorStop(0.32, sky.mid); grad.addColorStop(0.52, sky.horizon); grad.addColorStop(1, sky.fog);
    g.fillStyle = grad; g.fillRect(0, 0, 4, 512);
    const background = new THREE.CanvasTexture(c);
    background.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.background = background;
    scene.environment = env.texture;
    scene.environmentIntensity = sky.night ? 0.25 : 0.55;
    return () => { scene.background = null; scene.environment = null; background.dispose(); env.dispose(); pmrem.dispose(); };
  }, [scene, gl, sky]);
  return null;
}

/** Cars coming the other way. */
function Traffic({ night }: { night: boolean }) {
  const cars = useRef<THREE.Group[]>([]);
  useFrame(({ clock }) => {
    cars.current.forEach((car, i) => {
      const d = LENGTH - ((clock.elapsedTime * (3 + i * 0.5) + i * 83) % LENGTH);
      const p = at(d), s = rightOf(d);
      car.position.set(p.x - s.x * 1.7, 0, p.z - s.z * 1.7);
      car.rotation.y = headingAt(d) + Math.PI;
    });
  });
  return (
    <>
      {["#1d4ed8", "#e8e8ec", "#14151a"].map((c, i) => (
        <group key={c} ref={(g) => { if (g) cars.current[i] = g; }} scale={0.92}><Car color={c} night={night} /></group>
      ))}
    </>
  );
}

function Billboards() {
  const shown = projects.slice(0, 6);
  const maps = useTexture(shown.map((p) => p.image));
  const spots = useMemo(() => shown.map((_, i) => {
    const d = 34 + i * ((LENGTH - 80) / 5);
    const side = i % 2 ? 1 : -1;
    return { p: at(d).add(rightOf(d).multiplyScalar(side * 6)), yaw: headingAt(d) + Math.PI + side * 0.42 };
  }), [shown]);
  return (
    <>
      {maps.map((map, i) => (
        <group key={shown[i].slug} position={[spots[i].p.x, 0, spots[i].p.z]} rotation={[0, spots[i].yaw, 0]}>
          <mesh position={[0, 4.6, 0.09]}><planeGeometry args={[4.6, 2.9]} /><meshBasicMaterial map={map} toneMapped={false} fog={false} color="#e6e6e6" /></mesh>
          <mesh position={[0, 4.6, 0]} castShadow><boxGeometry args={[4.85, 3.15, 0.14]} /><meshStandardMaterial color="#1c1d24" metalness={0.8} roughness={0.35} /></mesh>
          {[-1.5, 1.5].map((x) => <mesh key={x} position={[x, 1.55, 0]} castShadow><cylinderGeometry args={[0.09, 0.09, 3.1, 10]} /><meshStandardMaterial color="#3a3c46" metalness={0.8} roughness={0.3} /></mesh>)}
        </group>
      ))}
    </>
  );
}

const START = 12;
const smooth = THREE.MathUtils.smoothstep;

function Drive({ progress, sky }: { progress: MotionValue<number>; sky: Sky }) {
  const car = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const beam = useRef<THREE.PointLight>(null);
  const parts = useRef<CarParts>({ wheels: [], front: [] });
  const state = useRef({ d: START, p: 0, turn: 0, look: new THREE.Vector3(), pos: new THREE.Vector3(), ready: false });

  useFrame(({ camera, size }, raw) => {
    const g = car.current, st = state.current;
    if (!g) return;
    const delta = Math.min(raw, 0.05);
    st.p = THREE.MathUtils.damp(st.p, progress.get(), 2, delta);
    const before = st.d;
    st.d = START + st.p * (LENGTH - START - 18);
    const d = st.d, moved = d - before;
    const p = at(d), s = rightOf(d), heading = headingAt(d);
    let turn = headingAt(d + 4) - headingAt(d - 1.5);
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    st.turn = THREE.MathUtils.damp(st.turn, turn, 5, delta);

    g.position.set(p.x + s.x * 1.7, 0, p.z + s.z * 1.7);
    g.rotation.y = heading + st.turn * 0.16;
    // suspension: the body rolls out of a bend and squats when accelerating
    if (body.current) {
      const speed = moved / Math.max(delta, 0.001);
      body.current.rotation.z = THREE.MathUtils.damp(body.current.rotation.z, st.turn * 0.055, 4, delta);
      body.current.rotation.x = THREE.MathUtils.damp(body.current.rotation.x, -THREE.MathUtils.clamp(speed * 0.0008, -0.03, 0.03), 4, delta);
    }
    parts.current.front.forEach((w) => (w.rotation.y = st.turn * 0.5));
    parts.current.wheels.forEach((w) => (w.rotation.x += moved / 0.39));

    // cinematic camera: opens beside the car, swings in behind, and pulls out at the end
    const tall = size.height > size.width;
    const intro = 1 - smooth(st.p, 0, 0.1), outro = smooth(st.p, 0.9, 1);
    const forward = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
    const back = at(d - (tall ? 15 : 12.5));
    const chase = back.add(rightOf(d - 12.5).multiplyScalar(1.5 - st.turn * 1.2)).setY(tall ? 7 : 5.2);
    const beside = g.position.clone().addScaledVector(forward, 8.5).addScaledVector(s, -5).setY(2.4);
    const above = g.position.clone().addScaledVector(forward, -11).setY(10);
    const goal = chase.lerp(beside, intro).lerp(above, outro);
    const target = g.position.clone().addScaledVector(forward, 3.5 * (1 - intro)).setY(1);
    if (!st.ready) { st.pos.copy(goal); st.look.copy(target); st.ready = true; }
    st.pos.lerp(goal, 1 - Math.exp(-5 * delta));
    st.look.lerp(target, 1 - Math.exp(-7 * delta));
    camera.position.copy(st.pos);
    camera.lookAt(st.look);
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = THREE.MathUtils.damp(cam.fov, (tall ? 66 : 54) + Math.min(Math.abs(moved / Math.max(delta, 0.001)) * 0.12, 4), 3, delta);
    cam.updateProjectionMatrix();

    if (sun.current) {
      sun.current.position.set(g.position.x - 14, 22, g.position.z + 10);
      sun.current.target.position.copy(g.position);
      sun.current.target.updateMatrixWorld();
    }
    beam.current?.position.copy(g.position).addScaledVector(forward, 4.2).setY(0.9);
  });

  return (
    <>
      <directionalLight ref={sun} color={sky.sun} intensity={sky.night ? 0.7 : 2.6} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004}
        shadow-camera-left={-28} shadow-camera-right={28} shadow-camera-top={28} shadow-camera-bottom={-28} shadow-camera-far={70} />
      {sky.night && <pointLight ref={beam} color="#fff0c8" intensity={28} distance={16} />}
      <group ref={car}><group ref={body}><Car color="#c8102e" parts={parts.current} night={sky.night} /></group></group>
    </>
  );
}

export default function Road3D({ progress, theme, active }: { progress: MotionValue<number>; theme: "light" | "dark"; active: boolean }) {
  const sky = skies[theme];
  // drop the resolution on machines that cannot keep up
  const [dpr, setDpr] = useState(1);
  return (
    <Canvas shadows="percentage" frameloop={active ? "always" : "never"} dpr={dpr} gl={{ antialias: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.3, far: 400, position: [0, 4, 14] }}>
      <PerformanceMonitor onDecline={() => setDpr(0.7)} onIncline={() => setDpr(1)} />
      <Atmosphere sky={sky} />
      <fog attach="fog" args={[sky.fog, 35, 135]} />
      <hemisphereLight args={[sky.mid, sky.ground, sky.night ? 0.8 : 0.9]} />
      <City sky={sky} />
      <Traffic night={sky.night} />
      <Billboards />
      <Drive progress={progress} sky={sky} />
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={sky.night ? 0.9 : 0.25} luminanceThreshold={sky.night ? 0.85 : 1.1} />
        <Vignette offset={0.25} darkness={0.55} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <SMAA />
      </EffectComposer>
    </Canvas>
  );
}
