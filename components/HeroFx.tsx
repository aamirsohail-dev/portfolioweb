"use client";
import { useEffect, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { Counter } from "./motion";

/** Arrives after a delay, springing forward out of the page. */
export function Enter({ children, delay, className }: { children: ReactNode; delay: number; className?: string }) {
  return (
    <motion.div className={className} style={{ transformPerspective: 900 }}
      initial={{ opacity: 0, y: 34, rotateX: -40, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
      transition={{ delay, type: "spring", stiffness: 110, damping: 16, filter: { delay, duration: 0.5 } }}>
      {children}
    </motion.div>
  );
}

/** The headline numbers, counting up one after another. */
export function Proof({ items }: { items: { value: number; suffix: string; label: string }[] }) {
  return (
    <ul className="hb-proof">
      {items.map((s, i) => (
        <motion.li key={s.label} initial={{ opacity: 0, scale: 0.5, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1.5 + i * 0.15, type: "spring", stiffness: 200, damping: 13 }}>
          <b className="grad"><Counter to={s.value} suffix={s.suffix} /></b>
          <span>{s.label}</span>
        </motion.li>
      ))}
    </ul>
  );
}

const chips = [
  { name: "Next.js", from: -260, depth: 34 },
  { name: "React", from: 260, depth: -26 },
  { name: "Laravel", from: -220, depth: -18 },
  { name: "Python", from: 220, depth: 42 },
];

function Chip({ i, mx, my }: { i: number; mx: MotionValue<number>; my: MotionValue<number> }) {
  const c = chips[i];
  const x = useTransform(mx, (v) => v * c.depth);
  const y = useTransform(my, (v) => v * c.depth);
  return (
    <motion.div className={`hb-chip hb-t${i}`} style={{ x, y }}>
      <motion.div initial={{ opacity: 0, x: c.from, rotate: c.from / 4, scale: 0.4 }} animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
        transition={{ delay: 0.9 + i * 0.16, type: "spring", stiffness: 80, damping: 13 }}>
        <span>{c.name}</span>
      </motion.div>
    </motion.div>
  );
}

/** Technology tags that fly in from the sides and drift with the mouse, each at its own depth. */
export function TechChips() {
  const still = useReducedMotion();
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  useEffect(() => {
    if (still) return;
    const move = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [still, mx, my]);
  return (
    <div className="hb-tech" aria-hidden="true">
      {chips.map((c, i) => <Chip key={c.name} i={i} mx={mx} my={my} />)}
    </div>
  );
}
