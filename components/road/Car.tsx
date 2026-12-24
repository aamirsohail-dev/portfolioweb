"use client";
import { useMemo } from "react";
import * as THREE from "three";

export type CarParts = { wheels: THREE.Group[]; front: THREE.Group[] };

/** Extrudes a side profile (x = length, y = height) across the width of the car. */
function extrude(shape: THREE.Shape, width: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 32 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  g.rotateY(-Math.PI / 2); // profile x now points forward (+z)
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), z = pos.getZ(i);
    const ends = 1 - 0.2 * THREE.MathUtils.smoothstep(Math.abs(z), 1.25, 2.3);
    const top = 1 - 0.17 * THREE.MathUtils.smoothstep(y, 0.75, 1.5);
    pos.setX(i, pos.getX(i) * ends * top);
  }
  g.computeVertexNormals();
  return g;
}

function geometries() {
  const body = new THREE.Shape();
  body.moveTo(-2.05, 0.36);
  body.lineTo(-1.78, 0.34);
  body.absarc(-1.32, 0.36, 0.46, Math.PI, 0, true); // rear wheel arch
  body.lineTo(0.9, 0.32);
  body.absarc(1.36, 0.36, 0.46, Math.PI, 0, true); // front wheel arch
  body.lineTo(2.02, 0.34);
  body.quadraticCurveTo(2.2, 0.38, 2.18, 0.58);
  body.quadraticCurveTo(2.14, 0.74, 1.85, 0.79);
  body.quadraticCurveTo(1.35, 0.9, 0.85, 0.93); // bonnet
  body.lineTo(-1.35, 0.99);
  body.quadraticCurveTo(-1.95, 1.0, -2.1, 0.9); // boot lip
  body.quadraticCurveTo(-2.2, 0.62, -2.05, 0.36);

  const glass = new THREE.Shape();
  glass.moveTo(-1.45, 0.95);
  glass.quadraticCurveTo(-0.95, 1.42, -0.45, 1.46);
  glass.quadraticCurveTo(0.05, 1.49, 0.3, 1.4);
  glass.quadraticCurveTo(0.7, 1.18, 1.02, 0.9);
  glass.lineTo(-1.45, 0.95);

  const roof = new THREE.Shape();
  roof.moveTo(-0.95, 1.36);
  roof.quadraticCurveTo(-0.6, 1.5, -0.2, 1.51);
  roof.quadraticCurveTo(0.15, 1.51, 0.36, 1.39);
  roof.quadraticCurveTo(0, 1.45, -0.3, 1.44);
  roof.quadraticCurveTo(-0.65, 1.43, -0.95, 1.36);

  return { body: extrude(body, 1.86, 0.13), glass: extrude(glass, 1.56, 0.07), roof: extrude(roof, 1.5, 0.06) };
}

function Wheel() {
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow><cylinderGeometry args={[0.39, 0.39, 0.3, 40]} /><meshStandardMaterial color="#0b0b0e" roughness={0.92} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, s * 0.152, 0]} scale={[1, s, 1]}>
          <mesh><cylinderGeometry args={[0.265, 0.265, 0.02, 40]} /><meshStandardMaterial color="#2a2d35" metalness={0.8} roughness={0.5} /></mesh>
          <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.255, 0.022, 10, 40]} /><meshStandardMaterial color="#e6e9f0" metalness={1} roughness={0.18} /></mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
              <mesh position={[0, 0.02, 0.13]}><boxGeometry args={[0.055, 0.025, 0.26]} /><meshStandardMaterial color="#d9dde6" metalness={1} roughness={0.22} /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.065, 0.065, 0.03, 20]} /><meshStandardMaterial color="#c3c8d4" metalness={1} roughness={0.25} /></mesh>
        </group>
      ))}
    </group>
  );
}

export default function Car({ color, parts, night = false }: { color: string; parts?: CarParts; night?: boolean }) {
  const g = useMemo(geometries, []);
  const paint = <meshPhysicalMaterial color={color} metalness={0.65} roughness={0.28} clearcoat={1} clearcoatRoughness={0.06} />;
  return (
    <>
      <mesh geometry={g.body} castShadow>{paint}</mesh>
      <mesh geometry={g.glass} castShadow><meshPhysicalMaterial color="#0a1020" metalness={0.9} roughness={0.04} clearcoat={1} /></mesh>
      <mesh geometry={g.roof}>{paint}</mesh>
      {/* lower skirt */}
      <mesh position={[0, 0.34, 0.02]}><boxGeometry args={[1.8, 0.14, 1.75]} /><meshStandardMaterial color="#101014" roughness={0.6} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 1.02, 1.03, 0.72]} castShadow><boxGeometry args={[0.2, 0.13, 0.22]} />{paint}</mesh>
          <mesh position={[s * 0.93, 0.86, -0.25]}><boxGeometry args={[0.03, 0.04, 0.24]} /><meshStandardMaterial color="#e6e9f0" metalness={1} roughness={0.2} /></mesh>
          <mesh position={[s * 0.62, 0.68, 2.16]}><boxGeometry args={[0.44, 0.11, 0.08]} /><meshStandardMaterial color="#fff" emissive="#fff3c4" emissiveIntensity={night ? 4 : 1.2} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.78, -2.16]}><boxGeometry args={[1.62, 0.09, 0.08]} /><meshStandardMaterial color="#ff1238" emissive="#ff1238" emissiveIntensity={night ? 4 : 1.4} /></mesh>
      <mesh position={[0, 0.55, -2.19]}><boxGeometry args={[0.52, 0.16, 0.03]} /><meshStandardMaterial color="#f4f4ef" /></mesh>
      <mesh position={[0, 0.5, 2.19]}><boxGeometry args={[0.9, 0.2, 0.06]} /><meshStandardMaterial color="#0c0c10" metalness={0.6} roughness={0.4} /></mesh>
      {[[-0.82, 1.36], [0.82, 1.36], [-0.82, -1.32], [0.82, -1.32]].map(([x, z], i) => (
        <group key={i} position={[x, 0.39, z]} ref={(el) => { if (el && parts && i < 2) parts.front[i] = el; }}>
          <group ref={(el) => { if (el && parts) parts.wheels[i] = el; }}><Wheel /></group>
        </group>
      ))}
    </>
  );
}
