"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useInView, useReducedMotion } from "motion/react";
import * as THREE from "three";
import { projects } from "@/lib/data";
import { useTheme } from "./useTheme";

const R = 4.2;
const ring = projects.slice(0, 12);

function Ring({ still }: { still: boolean }) {
  const router = useRouter();
  const group = useRef<THREE.Group>(null);
  const textures = useTexture(ring.map((p) => p.image));
  const [hover, setHover] = useState(-1);
  const drag = useRef({ on: false, x: 0, speed: 0, moved: 0 });
  const width = useThree((s) => s.viewport.width);
  const gl = useThree((s) => s.gl);
  const step = (Math.PI * 2) / ring.length;

  useFrame((_, d) => {
    const g = group.current;
    if (!g) return;
    const r = drag.current;
    g.rotation.y += r.speed + (still || hover >= 0 ? 0 : d * 0.12);
    r.speed *= 0.92;
    // scrolling tips the ring towards the viewer
    g.rotation.x = 0.08 + Math.min(window.scrollY / 1600, 0.35);
  });

  return (
    <group
      ref={group}
      position={[0, -0.15, 0]}
      scale={Math.min(1, Math.max(0.5, width / 11))}
      onPointerDown={(e) => { drag.current = { on: true, x: e.clientX, speed: 0, moved: 0 }; }}
      onPointerUp={() => { drag.current.on = false; }}
      onPointerLeave={() => { drag.current.on = false; }}
      onPointerMove={(e) => {
        const r = drag.current;
        if (!r.on) return;
        const dx = e.clientX - r.x;
        r.x = e.clientX;
        r.moved += Math.abs(dx);
        r.speed = dx * 0.0022;
      }}
    >
      {textures.map((map, i) => (
        <mesh
          key={projects[i].slug}
          rotation={[0, i * step, 0]}
          scale={hover === i ? [1.04, 1.08, 1.04] : [1, 1, 1]}
          onPointerOver={(e) => { e.stopPropagation(); setHover(i); gl.domElement.style.cursor = "pointer"; }}
          onPointerOut={() => { setHover(-1); gl.domElement.style.cursor = "grab"; }}
          onClick={(e) => { e.stopPropagation(); if (drag.current.moved < 6) router.push(`/projects/${projects[i].slug}`); }}
        >
          {/* a curved screen: one slice of a cylinder */}
          <cylinderGeometry args={[R, R, 1.35, 24, 1, true, -step * 0.46, step * 0.92]} />
          <meshBasicMaterial map={map} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function Waves({ color, still }: { color: string; still: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const cols = 90, rows = 45;
    const a = new Float32Array(cols * rows * 3);
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) a.set([(i - cols / 2) * 0.28, 0, (j - rows / 2) * 0.28], (i * rows + j) * 3);
    return a;
  }, []);
  useFrame(({ clock }) => {
    const p = ref.current?.geometry.attributes.position;
    if (!p) return;
    const t = still ? 0 : clock.elapsedTime;
    for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.8 + t) * 0.18 + Math.cos(p.getZ(i) * 0.9 + t * 0.8) * 0.18);
    p.needsUpdate = true;
  });
  return (
    <points ref={ref} position={[0, -1.7, 0]}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial color={color} size={0.035} transparent opacity={0.7} />
    </points>
  );
}

export default function Gallery3D() {
  const still = !!useReducedMotion();
  const { theme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box);
  // the canvas can miss its first measurement and stay blank, so ask it to measure again until it has
  useEffect(() => {
    let tries = 0;
    const timer = window.setInterval(() => {
      const canvas = box.current?.querySelector("canvas");
      const sized = canvas && Math.abs(canvas.clientWidth - box.current!.clientWidth) < 2;
      if (sized || ++tries > 40) window.clearInterval(timer);
      else window.dispatchEvent(new Event("resize"));
    }, 150);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div ref={box} style={{ position: "absolute", inset: 0 }}>
      <Canvas frameloop={seen ? "always" : "never"} camera={{ position: [0, 0.5, 8.8], fov: 34 }} dpr={[1, 1.6]} style={{ cursor: "grab", touchAction: "pan-y" }}>
        <Ring still={still} />
        <Waves color={theme === "light" ? "#5b4bff" : "#8ea2ff"} still={still} />
      </Canvas>
    </div>
  );
}
