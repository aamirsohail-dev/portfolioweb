import * as THREE from "three";

// street corners the car drives through
const corners = [[0, 14], [0, -40], [34, -40], [34, -86], [-12, -86], [-12, -132], [26, -132], [26, -200]]
  .map(([x, z]) => new THREE.Vector3(x, 0, z));

function buildRoute() {
  const route = new THREE.CurvePath<THREE.Vector3>();
  const R = 9;
  let from = corners[0];
  for (let i = 1; i < corners.length - 1; i++) {
    const c = corners[i];
    const a = c.clone().add(from.clone().sub(c).setLength(R));
    const b = c.clone().add(corners[i + 1].clone().sub(c).setLength(R));
    route.add(new THREE.LineCurve3(from, a));
    route.add(new THREE.QuadraticBezierCurve3(a, c, b));
    from = b;
  }
  route.add(new THREE.LineCurve3(from, corners[corners.length - 1]));
  route.arcLengthDivisions = 1200;
  return route;
}

const route = buildRoute();
export const LENGTH = route.getLength();
const u = (d: number) => THREE.MathUtils.clamp(d / LENGTH, 0.001, 0.999);
export const at = (d: number) => route.getPointAt(THREE.MathUtils.clamp(d / LENGTH, 0, 1));
export const headingAt = (d: number) => { const t = route.getTangentAt(u(d)); return Math.atan2(t.x, t.z); };
export const rightOf = (d: number) => { const t = route.getTangentAt(u(d)).normalize(); return new THREE.Vector3(-t.z, 0, t.x); };
const samples = Array.from({ length: 700 }, (_, i) => at((i / 699) * LENGTH));
export const distanceToRoad = (x: number, z: number) => samples.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.z - z)), Infinity);
export const rnd = (a: number, b: number) => Math.abs(Math.sin(a * 127.1 + b * 311.7) * 43758.5453) % 1; // same city every visit

export const skies = {
  light: { top: "#3f6fc4", mid: "#9fc0e8", horizon: "#ffd2a6", fog: "#e8c3a8", ground: "#77767c", road: "#2b2c33", walk: "#b9b4ae", sun: "#ffe2b0", lit: "#ffe3a3", night: false },
  dark: { top: "#02030c", mid: "#131840", horizon: "#4a2a63", fog: "#1a1436", ground: "#0d0d16", road: "#0e0f16", walk: "#2a2a39", sun: "#9db4ff", lit: "#ffcf80", night: true },
};
export type Sky = (typeof skies)["light"];
