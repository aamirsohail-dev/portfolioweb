"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { lab, services, stats, type LabItem } from "@/lib/data";
import { Counter, Reveal } from "./motion";

/* ---------- stats: dealt out of one stack, like cards ---------- */
function Dealt({ i, p, still }: { i: number; p: MotionValue<number>; still: boolean }) {
  const from = 1.5 - i; // how many card widths it sits from the middle
  const x = useTransform(p, [0, 1], [`${from * 100}%`, "0%"]);
  const rotate = useTransform(p, [0, 1], [-from * 14, 0]);
  const rotateY = useTransform(p, [0, 1], [180, 0]);
  const y = useTransform(p, [0, 0.5, 1], [80, -50, 0]);
  const s = stats[i];
  return (
    <motion.div className="card stat" style={still ? undefined : { x, y, rotate, rotateY, zIndex: 4 - i, transformPerspective: 900 }}>
      <strong className="grad"><Counter to={s.value} suffix={s.suffix} /></strong><span>{s.label}</span>
    </motion.div>
  );
}

export function StatsDeal() {
  const ref = useRef<HTMLElement>(null);
  const still = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.45"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  return <section ref={ref} className="wrap stats">{stats.map((s, i) => <Dealt key={s.label} i={i} p={p} still={still} />)}</section>;
}

/* ---------- services: a 3D wheel that turns as you scroll ---------- */
function Spoke({ i, turn }: { i: number; turn: MotionValue<number> }) {
  const rotateX = useTransform(turn, (v) => (v - i) * 38);
  const opacity = useTransform(turn, (v) => Math.max(0, 1 - Math.abs(v - i) * 0.55));
  const pointerEvents = useTransform(turn, (v) => (Math.abs(v - i) < 0.5 ? "auto" : "none"));
  const zIndex = useTransform(turn, (v) => 100 - Math.round(Math.abs(v - i) * 10));
  const s = services[i];
  return (
    <motion.article className="spoke" style={{ rotateX, opacity, pointerEvents, zIndex }}>
      <span className="grad">{String(i + 1).padStart(2, "0")}</span>
      <h3>{s.title}</h3>
      <p>{s.text}</p>
      <ul>{s.points.map((point) => <li key={point}>{point}</li>)}</ul>
      <Link className="btn primary" href={`/services/${s.slug}`}>Learn more</Link>
    </motion.article>
  );
}

export function ServiceWheel() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const turn = useSpring(useTransform(scrollYProgress, [0.04, 0.96], [0, services.length - 1]), { stiffness: 110, damping: 26 });
  const [on, setOn] = useState(0);
  useMotionValueEvent(turn, "change", (v) => setOn(Math.max(0, Math.min(services.length - 1, Math.round(v)))));
  return (
    <section ref={ref} className="wheel-stage" style={{ height: `${services.length * 45 + 100}vh` }}>
      <div className="wheel-stick">
        <div className="wrap wheel-grid">
          <div>
            <p className="kicker">Services</p>
            <h2>How I can help</h2>
            <ol>
              {services.map((s, i) => (
                <li key={s.slug} className={i === on ? "on" : ""}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>
              ))}
            </ol>
          </div>
          <div className="wheel">{services.map((s, i) => <Spoke key={s.slug} i={i} turn={turn} />)}</div>
        </div>
      </div>
    </section>
  );
}

/* ---------- lab: live screenshots swing in as floating 3D browser windows ---------- */
function Product({ item, i }: { item: LabItem; i: number }) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const side = i % 2 ? -1 : 1;
  const rotateY = useTransform(p, [0, 0.4, 0.65, 1], [side * 55, side * 11, side * 6, -side * 25]);
  const rotateX = useTransform(p, [0, 0.4, 1], [28, 3, -14]);
  const x = useTransform(p, [0, 0.4], [-side * 160, 0]);
  const scale = useTransform(p, [0, 0.4, 0.75, 1], [0.7, 1, 1, 0.9]);
  const chipY = useTransform(p, [0, 1], [90, -90]);
  const tagY = useTransform(p, [0, 1], [-70, 70]);
  const wordX = useTransform(p, [0, 1], [`${side * 25}%`, `${-side * 25}%`]);
  const shine = useTransform(p, [0.25, 0.7], ["-140%", "240%"]);
  const open = useTransform(p, [0.12, 0.42], ["inset(50% 0 50% 0)", "inset(0% 0 0% 0)"]);
  return (
    <article ref={ref} className={`product t${i % 4} ${i % 2 ? "flip" : ""}`}>
      <motion.b className="bigword" aria-hidden="true" style={still ? undefined : { x: wordX }}>{item.name}</motion.b>
      <motion.div className="window" style={still ? undefined : { rotateY, rotateX, x, scale, transformPerspective: 1300 }}>
        <div className="bar"><i /><i /><i /></div>
        <motion.div className="screenwrap" style={still ? undefined : { clipPath: open }}>
          {item.image ? <img src={item.image} alt={`${item.name} screenshot`} loading="lazy" /> : <div className={`blank c${i % 4}`}>{item.name}</div>}
          {!still && <motion.i className="shine" style={{ x: shine }} />}
        </motion.div>
        {item.tags.slice(0, 2).map((t, n) => (
          <motion.span key={t} aria-hidden="true" className={`orbit o${n}`} style={still ? undefined : { y: n ? chipY : tagY, z: 60 + n * 50 }}>{t}</motion.span>
        ))}
        <motion.span className="float" style={still ? undefined : { y: chipY, z: 80 }}>{item.kind}</motion.span>
      </motion.div>
      <Reveal from={i % 2 ? "left" : "right"}>
        <p className="kicker">{item.kind}</p>
        <h3>{item.name}</h3>
        <p className="about-item">{item.text}</p>
        <ul className="chips">{item.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        {item.url && <a className="btn primary" href={item.url} target="_blank" rel="noreferrer">Visit live site ↗</a>}
      </Reveal>
    </article>
  );
}

export const LabShowcase = ({ limit }: { limit?: number }) => (
  <div className="products">{lab.filter((l) => l.show).slice(0, limit).map((l, i) => <Product key={l.name} item={l} i={i} />)}</div>
);

/* ---------- closing call to action: opens through a circle ---------- */
export function Portal() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });
  const clipPath = useTransform(p, [0.05, 0.85], ["circle(4% at 50% 50%)", "circle(75% at 50% 50%)"]);
  const scale = useTransform(p, [0.2, 0.9], [1.5, 1]);
  return (
    <section ref={ref} className="portal">
      <motion.div className="cta" style={still ? undefined : { clipPath }}>
        <motion.div style={still ? undefined : { scale }}>
          <h2>Let&apos;s build your next product</h2>
          <p>Share your goals and I&apos;ll reply with clear next steps.</p>
          <Link className="btn light" href="/contact">Start a project</Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
