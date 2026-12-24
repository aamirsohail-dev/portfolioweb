"use client";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { at, distanceToRoad, headingAt, LENGTH, rightOf, rnd, type Sky } from "./route";

/* ---------- facades painted on canvas ---------- */
type Style = 0 | 1 | 2; // glass tower, brick block, white office
const TILE = { w: 8, h: 12.8 }; // metres covered by one texture: 4 windows x 4 floors

function facade(style: Style, sky: Sky) {
  const W = 256, H = 512;
  const make = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d")!] as const; };
  const [color, g] = make();
  const [glow, e] = make();
  const [rough, r] = make();
  g.fillStyle = ["#2c3b50", "#9a5a46", "#d8d4cc"][style]; g.fillRect(0, 0, W, H);
  e.fillStyle = "#000"; e.fillRect(0, 0, W, H);
  r.fillStyle = style === 0 ? "#555" : "#e8e8e8"; r.fillRect(0, 0, W, H);
  // grain so walls do not look flat
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = rnd(i, style) > 0.5 ? "#ffffff10" : "#00000018";
    g.fillRect(rnd(i, 1) * W, rnd(i, 2) * H, style === 1 ? 9 : 3, style === 1 ? 3 : 3);
  }
  const cw = W / 4, fh = H / 4;
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 4; col++) {
      const x = col * cw, y = row * fh;
      const [ix, iy, w, h] = style === 0 ? [3, 8, cw - 6, fh - 14] : style === 1 ? [15, 24, cw - 30, fh - 46] : [6, 30, cw - 12, fh - 56];
      const lit = rnd(col + style * 9, row * 3) > (sky.night ? 0.5 : 0.85);
      const shade = g.createLinearGradient(x + ix, y + iy, x + ix + w, y + iy + h);
      shade.addColorStop(0, sky.night ? "#1b2442" : "#b9d6f2");
      shade.addColorStop(0.45, sky.night ? "#0c1026" : "#4f6f98");
      shade.addColorStop(1, sky.night ? "#141a34" : "#24344f");
      if (style !== 0) { g.fillStyle = "#00000055"; g.fillRect(x + ix - 4, y + iy - 4, w + 8, h + 9); }
      g.fillStyle = lit && sky.night ? sky.lit : shade; g.fillRect(x + ix, y + iy, w, h);
      g.fillStyle = "#1a1d2699"; g.fillRect(x + ix + w / 2 - 1, y + iy, 2, h); // mullion
      if (lit) g.fillRect(x + ix, y + iy, w, h * (0.15 + rnd(row, col) * 0.3)); // blind
      if (style === 1) { g.fillStyle = "#e9e2d4"; g.fillRect(x + ix - 5, y + iy + h + 3, w + 10, 6); } // sill
      r.fillStyle = "#222"; r.fillRect(x + ix, y + iy, w, h);
      if (lit && sky.night) { e.fillStyle = sky.lit; e.globalAlpha = 0.55 + rnd(col, row) * 0.45; e.fillRect(x + ix, y + iy, w, h); e.globalAlpha = 1; }
    }
  if (style === 2) for (let row = 0; row < 4; row++) { g.fillStyle = "#00000030"; g.fillRect(0, row * fh + 8, W, 6); }
  const tex = (c: HTMLCanvasElement, srgb = true) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return { map: tex(color), emissive: tex(glow), rough: tex(rough, false) };
}

function shopFront(night: boolean) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 160;
  const g = c.getContext("2d")!;
  g.fillStyle = "#2a2a30"; g.fillRect(0, 0, 512, 160);
  for (let i = 0; i < 4; i++) {
    const x = i * 128 + 8;
    const grad = g.createLinearGradient(0, 30, 0, 150);
    grad.addColorStop(0, night ? "#ffe2a8" : "#bcd8ee"); grad.addColorStop(1, night ? "#c4843a" : "#4d6a88");
    g.fillStyle = grad; g.fillRect(x, 34, 112, 116);
    g.fillStyle = "#00000066";
    if (i % 2) g.fillRect(x + 54, 34, 4, 116); // double door
    else for (let k = 0; k < 4; k++) g.fillRect(x + 8 + k * 26, 112 - rnd(i, k) * 34, 18, 38 + rnd(k, i) * 30); // window display
    g.fillStyle = ["#e8e4da", "#f2c14e", "#e8e4da", "#7fd1c2"][i]; g.fillRect(x + 14, 9, 84, 14);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/* ---------- where the buildings stand ---------- */
const lots = (() => {
  const all: { x: number; z: number; w: number; h: number; style: Style }[] = [];
  for (let x = -54; x <= 68; x += 7.4)
    for (let z = 20; z >= -226; z -= 7.4) {
      const gap = distanceToRoad(x, z);
      if (gap < 9.4 || gap > 30) continue;
      const style = Math.floor(rnd(x, z) * 3) as Style;
      const w = 4.8 + rnd(z, x) * 1.6;
      const floors = style === 0 ? 7 + Math.floor(rnd(x + 2, z) * 8) : 3 + Math.floor(rnd(x + 2, z) * 5);
      all.push({ x, z, w, h: floors * (TILE.h / 4), style });
    }
  return all;
})();

/** A box whose texture repeats by real size, so every window is the same size. */
function block(w: number, h: number, d: number, x: number, y: number, z: number, offset: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const sizes = [[d, h], [d, h], [0, 0], [0, 0], [w, h], [w, h]];
  for (let face = 0; face < 6; face++)
    for (let v = 0; v < 4; v++) {
      const i = face * 4 + v, [fw, fh] = sizes[face];
      uv.setXY(i, fw ? uv.getX(i) * Math.round(fw / 2) / 4 + offset : 0.002, fh ? uv.getY(i) * (fh / TILE.h) : 0.002);
    }
  g.translate(x, y, z);
  return g;
}

function Towers({ sky, style }: { sky: Sky; style: Style }) {
  const tex = useMemo(() => facade(style, sky), [style, sky]);
  const geo = useMemo(() => mergeGeometries(lots.filter((l) => l.style === style).flatMap((l, i) => {
    const offset = (i % 4) / 4;
    const parts = [block(l.w, l.h, l.w, l.x, l.h / 2, l.z, offset)];
    if (l.h > 20) parts.push(block(l.w * 0.7, 6.4, l.w * 0.7, l.x, l.h + 3.2, l.z, offset)); // stepped crown
    return parts;
  })), [style]);
  useEffect(() => () => { tex.map.dispose(); tex.emissive.dispose(); tex.rough.dispose(); }, [tex]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial key={tex.map.uuid} map={tex.map} roughnessMap={tex.rough} emissiveMap={tex.emissive}
        emissive="#ffffff" emissiveIntensity={sky.night ? 1.25 : 0} metalness={style === 0 ? 0.6 : 0.08} />
    </mesh>
  );
}

/* ---------- roofs, shop fronts and street furniture ---------- */
type Item = { p: [number, number, number]; s: [number, number, number]; r?: number; c: string };

function Instances({ items, shape, glow = 0, rough = 0.8, metal = 0.1, shadow = false, map, lit = false }: { map?: THREE.Texture; lit?: boolean; items: Item[]; shape: "box" | "leaf" | "pole" | "ball"; glow?: number; rough?: number; metal?: number; shadow?: boolean }) {
  const setup = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    const dummy = new THREE.Object3D(), color = new THREE.Color();
    items.forEach((it, i) => {
      dummy.position.set(...it.p); dummy.scale.set(...it.s); dummy.rotation.set(0, it.r ?? 0, 0); dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  return (
    <instancedMesh key={items.length} ref={setup} args={[undefined, undefined, items.length]} frustumCulled={false} castShadow={shadow}>
      {shape === "box" && <boxGeometry />}
      {shape === "leaf" && <icosahedronGeometry args={[1, 2]} />}
      {shape === "pole" && <cylinderGeometry args={[1, 1.25, 1, 8]} />}
      {shape === "ball" && <sphereGeometry args={[1, 12, 12]} />}
      {glow ? <meshBasicMaterial toneMapped={false} color={new THREE.Color(glow, glow, glow)} /> : lit ? <meshBasicMaterial map={map} toneMapped={false} /> : <meshStandardMaterial map={map} roughness={rough} metalness={metal} />}
    </instancedMesh>
  );
}

function details(sky: Sky) {
  const roofs: Item[] = [], shops: Item[] = [], awnings: Item[] = [], trunks: Item[] = [], leaves: Item[] = [], poles: Item[] = [], lamps: Item[] = [], stripes: Item[] = [], dashes: Item[] = [];
  const awning = ["#c0392b", "#1f6f8b", "#2e7d4f", "#d08a20", "#5b3f8c"];
  lots.forEach((l, i) => {
    const top = l.h > 20 ? l.h + 6.4 : l.h;
    roofs.push({ p: [l.x, top + 0.15, l.z], s: [(l.h > 20 ? l.w * 0.7 : l.w) + 0.25, 0.3, (l.h > 20 ? l.w * 0.7 : l.w) + 0.25], c: "#4a4a52" });
    roofs.push({ p: [l.x + 0.7, top + 0.7, l.z - 0.6], s: [1.2, 0.8, 1], c: "#8b8d93" });
    // lit shop fronts on the ground floor, with awnings
    shops.push({ p: [l.x, 1.1, l.z], s: [l.w + 0.06, 2, l.w + 0.06], c: sky.night && i % 3 === 0 ? "#8fd0e8" : "#ffffff" });
    awnings.push({ p: [l.x, 2.35, l.z], s: [l.w + 0.9, 0.2, l.w + 0.9], c: awning[i % awning.length] });
  });
  for (let d = 4; d < LENGTH; d += 7.5)
    for (const side of [-1, 1]) {
      const p = at(d).add(rightOf(d).multiplyScalar(side * 4.3));
      if (distanceToRoad(p.x, p.z) < 3.9) continue;
      if (Math.round(d / 7.5) % 2) {
        poles.push({ p: [p.x, 2, p.z], s: [0.06, 4, 0.06], c: "#2f3138" });
        lamps.push({ p: [p.x, 4.1, p.z], s: [0.2, 0.14, 0.2], c: sky.night ? "#ffd89a" : "#cfcfd4" });
      } else {
        trunks.push({ p: [p.x, 0.8, p.z], s: [0.1, 1.6, 0.1], c: "#5a4030" });
        for (let k = 0; k < 4; k++) {
          const s = 0.55 + rnd(d, k) * 0.3;
          leaves.push({ p: [p.x + (rnd(k, d) - 0.5) * 0.8, 1.9 + rnd(d, k + side) * 0.7, p.z + (rnd(d + k, side) - 0.5) * 0.8], s: [s, s, s], c: ["#3f7a3a", "#4f8f45", "#2f6533"][k % 3] });
        }
      }
    }
  for (let d = 2; d < LENGTH; d += 3.4) {
    const p = at(d);
    dashes.push({ p: [p.x, 0.045, p.z], s: [0.12, 0.01, 1.5], r: headingAt(d), c: "#f4c95d" });
  }
  // zebra crossings on a few straights
  for (const d of [24, 74, 128, 188, 238])
    for (let k = -4; k <= 4; k++) {
      const p = at(d).add(rightOf(d).multiplyScalar(k * 0.62));
      stripes.push({ p: [p.x, 0.047, p.z], s: [0.32, 0.01, 2.2], r: headingAt(d), c: "#e9e9ea" });
    }
  return { roofs, shops, awnings, trunks, leaves, poles, lamps, stripes, dashes };
}

/* ---------- road ---------- */
function ribbon(width: number, offset: number, y: number) {
  const pos: number[] = [], uv: number[] = [], index: number[] = [], N = 700;
  for (let i = 0; i <= N; i++) {
    const d = (i / N) * LENGTH, p = at(d), s = rightOf(d);
    [offset - width / 2, offset + width / 2].forEach((w, side) => {
      pos.push(p.x + s.x * w, y, p.z + s.z * w);
      uv.push(side, d / 6);
    });
    if (i < N) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function asphalt() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#bbb"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = rnd(i, 3) > 0.5 ? "#fff" : "#555";
    g.fillRect(rnd(i, 4) * 256, rnd(i, 5) * 256, 1.5, 1.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export default function City({ sky }: { sky: Sky }) {
  const d = useMemo(() => details(sky), [sky]);
  const geo = useMemo(() => ({
    road: ribbon(7, 0, 0.02), walkL: ribbon(2.2, -4.6, 0.06), walkR: ribbon(2.2, 4.6, 0.06),
    kerbL: ribbon(0.18, -3.5, 0.09), kerbR: ribbon(0.18, 3.5, 0.09), edgeL: ribbon(0.1, -3.15, 0.045), edgeR: ribbon(0.1, 3.15, 0.045),
  }), []);
  const grain = useMemo(asphalt, []);
  const front = useMemo(() => shopFront(sky.night), [sky]);
  const side = THREE.DoubleSide;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, -0.02, -90]} receiveShadow><planeGeometry args={[400, 500]} /><meshStandardMaterial color={sky.ground} roughness={1} /></mesh>
      {/* a slightly wet road catches the lights at night */}
      <mesh geometry={geo.road} receiveShadow><meshStandardMaterial map={grain} color={sky.road} roughness={sky.night ? 0.32 : 0.85} metalness={sky.night ? 0.45 : 0.05} side={side} /></mesh>
      {[geo.walkL, geo.walkR].map((g, i) => <mesh key={i} geometry={g} receiveShadow><meshStandardMaterial map={grain} color={sky.walk} side={side} /></mesh>)}
      {[geo.kerbL, geo.kerbR].map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color="#d8d6d0" side={side} /></mesh>)}
      {[geo.edgeL, geo.edgeR].map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color="#e8e6de" side={side} /></mesh>)}
      {([0, 1, 2] as const).map((s) => <Towers key={s} sky={sky} style={s} />)}
      <Instances shape="box" items={d.roofs} />
      <Instances shape="box" items={d.shops} rough={0.2} metal={0.3} map={front} lit={sky.night} />
      <Instances shape="box" items={d.awnings} shadow />
      <Instances shape="pole" items={d.trunks} shadow />
      <Instances shape="leaf" items={d.leaves} rough={1} shadow />
      <Instances shape="pole" items={d.poles} metal={0.7} rough={0.4} />
      <Instances shape="ball" items={d.lamps} glow={sky.night ? 3 : 1} />
      <Instances shape="box" items={d.stripes} />
      <Instances shape="box" items={d.dashes} />
    </>
  );
}
