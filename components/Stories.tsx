"use client";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { projects } from "@/lib/data";
import ExpertiseArt from "./ExpertiseArt";

/** Scroll progress through a tall section, smoothed so motion never jumps. */
function useStage(ref: RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.0005 });
}

function Stage({ height, className, children }: { height: string; className: string; children: (p: MotionValue<number>) => ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const p = useStage(ref);
  const still = useReducedMotion();
  return (
    <section ref={ref} className={`stage ${className} ${still ? "still" : ""}`} style={{ height: still ? undefined : height }}>
      <div className="stage-stick">{children(p)}</div>
    </section>
  );
}

function StageHead({ kicker, title, text, opacity }: { kicker: string; title: string; text: string; opacity?: MotionValue<number> }) {
  return (
    <motion.header className="stage-title" style={{ opacity }}>
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
      <p className="sub">{text}</p>
    </motion.header>
  );
}

/** A small working app inside the phone: tap a project to open it, then go back. */
function PhoneApp({ scroll, closeAt }: { scroll: MotionValue<string>; closeAt: MotionValue<number> }) {
  const [open, setOpen] = useState<(typeof projects)[number] | null>(null);
  // shut the detail view before the phone zooms away
  useMotionValueEvent(closeAt, "change", (v) => { if (v > 0.66) setOpen(null); });
  return (
    <div className="app">
      <div className="app-bar"><b>Projects</b><small>{projects.length} websites</small></div>
      <div className="app-list">
        <motion.div style={{ y: scroll }}>
          {projects.map((pr) => (
            <button key={pr.slug} type="button" onClick={() => setOpen(pr)} aria-label={`Open ${pr.name}`}>
              <img src={pr.image} alt="" loading="lazy" />
              <span><b>{pr.name}</b><small>{pr.category}</small></span>
              <i aria-hidden="true">›</i>
            </button>
          ))}
        </motion.div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div key={open.slug} className="app-detail" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 30 }}>
            <button type="button" className="back" onClick={() => setOpen(null)}>‹ Back</button>
            <img src={open.image} alt={`${open.name} website`} />
            <div>
              <small>{open.category}</small>
              <h3>{open.name}</h3>
              <p>{open.summary}</p>
              <a className="btn primary" href={open.url} target="_blank" rel="noreferrer">Visit live site ↗</a>
              <Link className="btn" href={`/projects/${open.slug}`}>Project page</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- 1. A phone that cards come out of, then grows into the next section ---------- */
const features = [
  { title: "Mobile first", text: "Designed for thumbs, then scaled up.", x: -360, y: -130, r: 28 },
  { title: "Fast loading", text: "Light pages that open quickly.", x: 360, y: -40, r: -28 },
  { title: "Easy to use", text: "Clear actions on every screen.", x: -340, y: 140, r: 22 },
];

function PhoneScene({ p }: { p: MotionValue<number> }) {
  const y = useTransform(p, [0, 0.18], [420, 0]);
  const rotateY = useTransform(p, [0, 0.18, 0.34, 0.5, 0.64], [-55, -7, 7, -5, 0]);
  const rotateX = useTransform(p, [0, 0.18, 0.66], [40, 2, 0]);
  const scale = useTransform(p, [0.64, 0.84], [1, 9]);
  const scroll = useTransform(p, [0.24, 0.62], ["0%", "-62%"]);
  const spread = useTransform(p, [0.24, 0.4, 0.55, 0.64], [0, 1, 1, 0]);
  const phoneFade = useTransform(p, [0.8, 0.86], [1, 0]);
  const title = useTransform(p, [0, 0.08, 0.55, 0.64], [0, 1, 1, 0]);
  const next = useTransform(p, [0.78, 0.88], [0, 1]);
  const nextScale = useTransform(p, [0.78, 0.94], [0.6, 1]);
  const events = useTransform(p, (v) => (v > 0.84 ? "auto" : "none"));
  return (
    <>
      <StageHead kicker="Mobile experience" title="Explore my work on a phone" text="Tap any project inside the screen to open it." opacity={title} />
      {features.map((f, i) => <Feature key={f.title} f={f} spread={spread} delay={i} />)}
      <motion.div className="phone" style={{ y, rotateX, rotateY, scale, opacity: phoneFade, transformPerspective: 1200 }}>
        <div className="screen"><PhoneApp scroll={scroll} closeAt={p} /></div>
        <i className="island" />
      </motion.div>
      <motion.div className="emerge" style={{ opacity: next, scale: nextScale, pointerEvents: events }}>
        <h2>One design.<br />Every screen.</h2>
        <p>Phone, tablet, laptop or big monitor: the layout adapts and stays sharp.</p>
        <Link className="btn light" href="/services/responsive">Responsive websites →</Link>
      </motion.div>
    </>
  );
}

function Feature({ f, spread, delay }: { f: (typeof features)[number]; spread: MotionValue<number>; delay: number }) {
  const x = useTransform(spread, (v) => v * f.x);
  const y = useTransform(spread, (v) => v * f.y);
  const rotateY = useTransform(spread, [0, 1], [90, f.r]);
  const scale = useTransform(spread, [0, 1], [0.3, 1]);
  const opacity = useTransform(spread, [0, 0.35 + delay * 0.1, 1], [0, 0.4, 1]);
  return (
    <motion.div className={`feature f${delay}`} style={{ x, y, rotateY, scale, opacity, transformPerspective: 900 }}>
      <h3>{f.title}</h3><p>{f.text}</p>
    </motion.div>
  );
}

export const PhoneStory = () => <Stage height="480vh" className="phone-stage">{(p) => <PhoneScene p={p} />}</Stage>;

/* ---------- 2. A laptop that opens, then the website pulls apart into layers ---------- */
const layers = [
  { label: "Design", image: projects[0].image },
  { label: "Front-end", image: projects[2].image },
  { label: "Back-end", image: "/lab/quickworx.webp" },
];

function Layer({ i, explode, label, image }: { i: number; explode: MotionValue<number>; label: string; image: string }) {
  const z = useTransform(explode, (v) => v * (i * 150 + 30));
  const x = useTransform(explode, (v) => v * (i - 1) * 190);
  const y = useTransform(explode, (v) => v * (1 - i) * 44);
  const tag = useTransform(explode, [0.4, 1], [0, 1]);
  return (
    <motion.div className="layer" style={{ x, y, z }}>
      <img src={image} alt="" loading="lazy" />
      <motion.b style={{ opacity: tag }}>{label}</motion.b>
    </motion.div>
  );
}

function LaptopScene({ p }: { p: MotionValue<number> }) {
  const lid = useTransform(p, [0.05, 0.38], [-92, 0]);
  const explode = useTransform(p, [0.5, 0.82], [0, 1]);
  const turn = useTransform(p, [0, 0.4, 0.82, 1], [34, 0, -30, -18]);
  const tilt = useTransform(p, [0, 0.4, 1], [24, 4, 10]);
  const scale = useTransform(p, [0, 0.3, 0.5, 0.82, 1], [0.6, 1, 1, 0.82, 0.55]);
  const opacity = useTransform(p, [0.92, 1], [1, 0.2]);
  return (
    <>
      <StageHead kicker="Process" title="Built layer by layer" text="Design, front-end and back-end, planned to work as one product." />
      <motion.div className="laptop" style={{ rotateY: turn, rotateX: tilt, scale, opacity }}>
        <motion.div className="lid" style={{ rotateX: lid }}>
          <img src={projects[1].image} alt="" loading="lazy" />
          {layers.map((l, i) => <Layer key={l.label} i={i} explode={explode} label={l.label} image={l.image} />)}
        </motion.div>
        <div className="base"><i /></div>
      </motion.div>
    </>
  );
}

export const LaptopStory = () => <Stage height="360vh" className="laptop-stage">{(p) => <LaptopScene p={p} />}</Stage>;

/* ---------- 3. Each panel shrinks away and the next one comes out of it ---------- */
const panels = [
  { kicker: "Expertise 01", title: "Web apps and SaaS", text: "Accounts, payments, dashboards and realtime updates.", href: "/services/web-apps", tone: "p0" },
  { kicker: "Expertise 02", title: "AI and automation", text: "AI features and pipelines that take repetitive work off your team.", href: "/services/ai", tone: "p1" },
  { kicker: "Expertise 03", title: "Desktop and tools", text: "Desktop apps and utilities that fit the way you work.", href: "/lab", tone: "p2" },
];

function Panel({ i, p }: { i: number; p: MotionValue<number> }) {
  const n = panels.length;
  const at = i / n;
  const last = i === n - 1;
  // opens out of a small window in the middle, later sinks back into the distance
  const clip = useTransform(p, [at - 0.14, at + 0.05], i ? ["inset(50% 50% 50% 50% round 60px)", "inset(0% 0% 0% 0% round 0px)"] : ["inset(0% 0% 0% 0% round 0px)", "inset(0% 0% 0% 0% round 0px)"]);
  const out = [at + 1 / n - 0.14, at + 1 / n + 0.05];
  const scale = useTransform(p, out, [1, last ? 1 : 0.72]);
  const opacity = useTransform(p, [at - 0.14, at - 0.07, out[1] - 0.05, out[1]], [i ? 0 : 1, 1, 1, last ? 1 : 0]);
  const textY = useTransform(p, [at - 0.08, at + 0.1], [i ? 140 : 0, 0]);
  const numberX = useTransform(p, [at - 0.14, at + 0.34], ["30%", "-30%"]);
  const events = useTransform(opacity, (v) => (v > 0.9 ? "auto" : "none"));
  const c = panels[i];
  return (
    <motion.div className={`panel ${c.tone}`} style={{ clipPath: clip, scale, opacity, zIndex: i, pointerEvents: events }}>
      <motion.b className="panel-num" aria-hidden="true" style={{ x: numberX }}>0{i + 1}</motion.b>
      <div className="panel-grid">
        <motion.div className="panel-text" style={{ y: textY }}>
          <p className="kicker">{c.kicker}</p>
          <h2>{c.title}</h2>
          <p>{c.text}</p>
          <Link className="btn light" href={c.href}>Explore →</Link>
        </motion.div>
        <ExpertiseArt i={i} p={p} at={at} />
      </div>
    </motion.div>
  );
}

export const ShrinkStory = () => (
  <Stage height="440vh" className="shrink-stage">{(p) => <>{panels.map((c, i) => <Panel key={c.title} i={i} p={p} />)}</>}</Stage>
);
