"use client";
import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

// where each effect starts from: [x, y, z, rotateX, rotateY, rotateZ]
const from = {
  rise: [0, 120, -180, 38, 0, 0],
  left: [-110, 40, -120, 0, 42, -3],
  right: [110, 40, -120, 0, -42, 3],
  stand: [0, 60, 0, 58, 0, 0],
  deal: [0, 140, -60, 0, 70, 8],
} as const;

export type Effect = keyof typeof from;

/** Moves its children into place in 3D, following the scroll position both ways. */
export default function Scroll3D({ children, effect = "rise", className }: { children: ReactNode; effect?: Effect; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.68"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const [fx, fy, fz, frx, fry, frz] = from[effect];
  const x = useTransform(p, [0, 1], [fx, 0]);
  const y = useTransform(p, [0, 1], [fy, 0]);
  const z = useTransform(p, [0, 1], [fz, 0]);
  const rotateX = useTransform(p, [0, 1], [frx, 0]);
  const rotateY = useTransform(p, [0, 1], [fry, 0]);
  const rotateZ = useTransform(p, [0, 1], [frz, 0]);
  const opacity = useTransform(p, [0, 0.75], [0, 1]);
  // the outer box stays put so the scroll position is measured correctly
  return (
    <div ref={ref} className={className}>
      <motion.div className="s3d" style={still ? undefined : { x, y, z, rotateX, rotateY, rotateZ, opacity, transformPerspective: 1100 }}>
        {children}
      </motion.div>
    </div>
  );
}

/** The top of a page sinks back into the distance as you scroll away. */
export function HeroDrift({ text, art }: { text: ReactNode; art: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const fade = useTransform(scrollYProgress, [0.2, 0.9], [1, 0]);
  const artY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.35]);
  const spin = useTransform(scrollYProgress, [0, 1], [0, 40]);
  return (
    <section ref={ref} className="wrap page-hero">
      <motion.div style={still ? undefined : { y, rotateX, opacity: fade, transformPerspective: 900 }}>{text}</motion.div>
      <motion.div style={still ? undefined : { y: artY, scale, rotate: spin, opacity: fade }}>{art}</motion.div>
    </section>
  );
}
