"use client";
import { useEffect, useRef, type ReactNode, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

/** Headline whose letters swing up into place one by one, in 3D. */
export function SplitTitle({ lead, accent }: { lead: string; accent: string }) {
  let n = 0;
  const word = (w: string, grad: boolean) => (
    <span key={`${w}-${n}`} className="word" aria-hidden="true">
      {[...w].map((ch) => {
        const delay = 0.15 + n++ * 0.035;
        return (
          <motion.span key={delay} className={grad ? "letter grad" : "letter"}
            initial={{ opacity: 0, y: "0.8em", rotateX: -95 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay, type: "spring", stiffness: 170, damping: 14 }}>
            {ch}
          </motion.span>
        );
      })}
    </span>
  );
  return (
    <h1 className="split-title" aria-label={`${lead} ${accent}`}>
      {lead.split(" ").map((w) => <span key={w}>{word(w, false)} </span>)}
      {word(accent, true)}
    </h1>
  );
}

/** A button that leans towards the mouse, like a magnet. */
export function Magnetic({ children }: { children: ReactNode }) {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - b.left - b.width / 2) * 0.35);
    y.set((e.clientY - b.top - b.height / 2) * 0.5);
  };
  return (
    <motion.span className="magnetic" style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.span>
  );
}

/** A soft light that trails the mouse across the whole site. */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || still || !window.matchMedia("(pointer: fine)").matches) return;
    let x = -500, y = -500, cx = x, cy = y, frame = 0;
    const follow = () => {
      cx += (x - cx) * 0.12;
      cy += (y - cy) * 0.12;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(follow) : 0;
    };
    const move = (e: globalThis.PointerEvent) => {
      x = e.clientX; y = e.clientY;
      el.style.opacity = "1";
      if (!frame) frame = requestAnimationFrame(follow);
    };
    window.addEventListener("pointermove", move);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(frame); };
  }, [still]);
  return <div ref={ref} className="cursor-glow" aria-hidden="true" />;
}
