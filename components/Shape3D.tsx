"use client";
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import type { Mesh } from "three";

function Geometry({ kind }: { kind: number }) {
  switch (kind % 4) {
    case 0: return <torusKnotGeometry args={[1.05, 0.34, 180, 24]} />;
    case 1: return <icosahedronGeometry args={[1.6, 0]} />;
    case 2: return <torusGeometry args={[1.25, 0.5, 32, 90]} />;
    default: return <octahedronGeometry args={[1.7, 0]} />;
  }
}

function Spin({ kind, still }: { kind: number; still: boolean }) {
  const ref = useRef<Mesh>(null);
  useFrame((_, d) => {
    if (!ref.current || still) return;
    ref.current.rotation.x += d * 0.2;
    ref.current.rotation.y += d * 0.3;
  });
  return (
    <Float speed={still ? 0 : 2}>
      <mesh ref={ref} rotation={[0.5, 0.6, 0]}>
        <Geometry kind={kind} />
        <meshStandardMaterial color="#6b5cff" metalness={0.55} roughness={0.2} flatShading={kind % 2 === 1} />
      </mesh>
    </Float>
  );
}

export default function Shape3D({ kind = 0 }: { kind?: number }) {
  const still = !!useReducedMotion();
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 1.6]}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <pointLight position={[-3, -2, 2]} intensity={25} color="#22d3ee" />
      <pointLight position={[3, -2, 1]} intensity={20} color="#ff5fa2" />
      <Spin kind={kind} still={still} />
    </Canvas>
  );
}
