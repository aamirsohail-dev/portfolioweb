"use client";
import { useRef, type ReactNode } from "react";
import { motion, useAnimationFrame, useReducedMotion, useScroll, useTransform } from "motion/react";
import { tech } from "@/lib/data";

/** Glass cubes that float and tumble as the page scrolls. */
export function Cubes({ count = 4 }: { count?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [120, -120]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-40, 60]);
  return (
    <div ref={ref} className="cubes" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <motion.div key={i} className={`cube-slot s${i}`} style={still ? undefined : { y, rotate }}>
          <div className="cube">{Array.from({ length: 6 }, (_, f) => <i key={f} />)}</div>
        </motion.div>
      ))}
    </div>
  );
}

/** Technologies arranged on a rotating 3D drum. */
export function TechDrum() {
  const ref = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLUListElement>(null);
  const still = useReducedMotion();
  useAnimationFrame((time) => {
    if (drum.current) drum.current.style.transform = `rotateX(-4deg) rotateY(${(still ? 0 : time * 0.012) + window.scrollY * 0.15}deg)`;
  });
  return (
    <div ref={ref} className="drum" aria-label="Technologies I use">
      <ul ref={drum}>
        {tech.map((t, i) => <li key={t} style={{ transform: `rotateY(${(360 / tech.length) * i}deg) translateZ(var(--r))` }}>{t}</li>)}
      </ul>
    </div>
  );
}

/** Turns each card towards the middle of the screen, like a cover-flow. */
export function CoverSlide({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  useAnimationFrame(() => {
    const el = ref.current, card = inner.current;
    if (!el || !card) return;
    const b = el.getBoundingClientRect();
    const pinned = el.closest(".hs")?.classList.contains("pinned");
    const off = pinned ? Math.max(-1, Math.min(1, (b.left + b.width / 2 - window.innerWidth / 2) / (window.innerWidth / 2))) : 0;
    card.style.transform = still || !pinned ? "" : `perspective(1100px) rotateY(${-off * 34}deg) scale(${1 - Math.abs(off) * 0.14})`;
  });
  return <div ref={ref} className="slide"><div ref={inner}>{children}</div></div>;
}

/** Hero text drifts back into the distance as you leave it. */
export function HeroDepth({ children }: { children: ReactNode }) {
  const still = useReducedMotion();
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, 500], [0, 35]);
  const y = useTransform(scrollY, [0, 500], [0, 90]);
  const opacity = useTransform(scrollY, [0, 450], [1, 0]);
  return <motion.div className="hero-copy" style={still ? undefined : { rotateX, y, opacity, transformPerspective: 900 }}>{children}</motion.div>;
}
