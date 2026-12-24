"use client";
import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { animate, motion, MotionConfig, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";

export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const entrances = {
  up: { y: 60, rotateX: -18 },
  left: { x: -90, rotateY: 45 },
  right: { x: 90, rotateY: -45 },
  flip: { y: 40, rotateY: 90 },
  zoom: { y: 80, rotateX: 45, scale: 0.6 },
};

/** Fades and flips into view in 3D while scrolling. */
export function Reveal({ children, delay = 0, className, from = "up" }: { children: ReactNode; delay?: number; className?: string; from?: keyof typeof entrances }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...entrances[from] }}
      whileInView={{ opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1000 }}
    >
      {children}
    </motion.div>
  );
}

export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    ry.set((x - 0.5) * 12);
    rx.set((0.5 - y) * 12);
    e.currentTarget.style.setProperty("--x", `${x * 100}%`);
    e.currentTarget.style.setProperty("--y", `${y * 100}%`);
  };
  return (
    <motion.div className={`card tilt ${className}`} style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={move} onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      {children}
    </motion.div>
  );
}

export function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const a = animate(0, to, { duration: 1.6, onUpdate: (v) => setN(Math.round(v)) });
    return () => a.stop();
  }, [seen, to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

/** A statement that lights up word by word as you scroll. */
export function ScrollText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className="statement">
      {words.map((w, i) => <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />)}
    </p>
  );
}

/** Vertical scrolling moves the children sideways while the section stays pinned. */
export function HorizontalScroll({ children, header }: { children: ReactNode; header: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const [distance, setDistance] = useState(0);
  useEffect(() => {
    const q = window.matchMedia("(min-width: 900px) and (min-height: 520px) and (prefers-reduced-motion: no-preference)");
    const update = () => setWide(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  // measure only once the cards are laid out in a row
  useEffect(() => {
    const el = track.current;
    if (!wide || !el) return;
    const measure = () => setDistance(Math.max(0, el.offsetWidth - document.documentElement.clientWidth));
    const o = new ResizeObserver(measure);
    o.observe(el);
    window.addEventListener("resize", measure);
    return () => { o.disconnect(); window.removeEventListener("resize", measure); };
  }, [wide]);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, (p) => (wide ? -p * distance : 0));
  return (
    <section ref={section} className={wide ? "hs pinned" : "hs"} style={wide ? { height: `calc(100vh + ${distance}px)` } : undefined}>
      <div className="hs-stick">
        <div className="wrap">{header}</div>
        <motion.div ref={track} className="hs-track" style={{ x }}>{children}</motion.div>
      </div>
    </section>
  );
}

/** Line that draws itself down a timeline. */
export function Timeline({ items }: { items: { when: string; title: string; place: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.55"] });
  return (
    <ol ref={ref} className="timeline">
      <motion.i style={{ scaleY: scrollYProgress }} />
      {items.map((t) => (
        <li key={t.title}><Reveal><small>{t.when}</small><h3>{t.title}</h3><p>{t.place}</p></Reveal></li>
      ))}
    </ol>
  );
}

/** A whole section swings up in 3D, tied to the scroll position. */
export function Section3D({ children, className = "wrap" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.6"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [110, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [0.15, 1]);
  return (
    <section ref={ref} className={className}>
      <motion.div style={still ? undefined : { rotateX, y, scale, opacity, transformPerspective: 1100, transformOrigin: "50% 0%" }}>{children}</motion.div>
    </section>
  );
}
