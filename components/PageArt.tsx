"use client";
import { useEffect, useState, type ReactNode, type PointerEvent } from "react";
import { animate, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import ExpertiseArt from "./ExpertiseArt";
import { lab, profile, projects } from "@/lib/data";

export type ArtKind = "about" | "services" | "projects" | "lab" | "contact" | "web-apps" | "ai" | "layers";

/** A 3D stage that leans towards the mouse. */
function Stage({ children, className }: { children: ReactNode; className: string }) {
  const rx = useSpring(useMotionValue(0), { stiffness: 90, damping: 16 });
  const ry = useSpring(useMotionValue(0), { stiffness: 90, damping: 16 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - b.left) / b.width - 0.5) * 22);
    rx.set((0.5 - (e.clientY - b.top) / b.height) * 16);
  };
  return (
    <div className={`pa ${className}`} aria-hidden="true" onPointerMove={move} onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      <motion.div className="pa-3d" style={{ rotateX: rx, rotateY: ry }}>{children}</motion.div>
    </div>
  );
}

const words = ["Next.js", "React", "Laravel", "Python", "TypeScript", "Django", "Node.js", "Docker", "Figma", "OpenAI", "Claude", "Redis", "MySQL", "PHP", "Electron", "Stripe", "FastAPI", "Tailwind", "Prisma", "AWS"];

/** Technology names on a slowly turning sphere. */
function Globe() {
  return (
    <Stage className="pa-globe">
      <div className="globe">
        <i className="meridian" /><i className="meridian m2" /><i className="meridian m3" />
        {words.map((w, i) => {
          // spread the words evenly over the sphere
          const y = 1 - (2 * (i + 0.5)) / words.length;
          const lon = (i * 137.5) % 360;
          const lat = (-Math.asin(y) * 180) / Math.PI;
          return (
            <span key={w} style={{ transform: `rotateY(${lon}deg) rotateX(${lat}deg) translateZ(var(--r))` }}>
              <b style={{ animationDelay: `${-(lon / 360) * 24}s` }}>{w}</b>
            </span>
          );
        })}
      </div>
    </Stage>
  );
}

const layers = ["Launch", "Back-end", "Front-end", "Design"];

/** The parts of a product, pulled apart in an isometric stack. */
function Layers() {
  return (
    <Stage className="pa-layers">
      <div className="iso">
        {layers.map((l, i) => (
          <div key={l} className={`slab s${i}`} style={{ animationDelay: `${i * 0.18}s` }}>
            <b>{l}</b>
            <i /><i /><i />
          </div>
        ))}
      </div>
    </Stage>
  );
}

/** A tilted wall of website screenshots, each column drifting its own way. */
function Wall() {
  return (
    <Stage className="pa-wall">
      <div className="wall">
        {[0, 1, 2].map((c) => {
          const set = projects.filter((_, i) => i % 3 === c);
          return (
            <div key={c} className={`col col${c}`}>
              {[...set, ...set].map((p, i) => <img key={i} src={p.image} alt="" />)}
            </div>
          );
        })}
      </div>
    </Stage>
  );
}

/** Product screenshots that deal themselves to the front, one after another. */
function Deck() {
  const shots = lab.filter((l) => l.show && l.image);
  const [front, setFront] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setFront((n) => (n + 1) % shots.length), 2800);
    return () => window.clearInterval(t);
  }, [shots.length]);
  return (
    <Stage className="pa-deck">
      {shots.map((s, i) => {
        const place = (i - front + shots.length) % shots.length;
        return (
          <motion.figure key={s.name} style={{ zIndex: shots.length - place }}
            animate={{ x: place * 34, y: place * -42, z: place * -110, rotateY: -18, opacity: 1 - place * 0.22 }}
            transition={{ type: "spring", stiffness: 110, damping: 18 }}>
            <img src={s.image} alt="" />
            <figcaption>{s.name}</figcaption>
          </motion.figure>
        );
      })}
    </Stage>
  );
}

/** An envelope that opens and sends its letter up. */
function Envelope() {
  return (
    <Stage className="pa-mail">
      <div className="mail">
        <div className="mail-back" />
        <div className="letter"><b>Hello, {profile.name.split(" ")[0]} 👋</b><i /><i /><i /></div>
        <div className="mail-front" />
        <div className="flap" />
      </div>
      {[0, 1, 2].map((n) => <span key={n} className={`plane p${n}`}>➤</span>)}
    </Stage>
  );
}

/** The expertise scenes from the home page, assembling as the page opens. */
function Scene({ i }: { i: number }) {
  const p = useMotionValue(-0.12);
  const at = i / 3;
  const shifted = useTransform(p, (v) => v + at);
  useEffect(() => {
    const a = animate(p, 0.16, { duration: 2.2, ease: "easeOut" });
    return () => a.stop();
  }, [p]);
  return <Stage className={`pa-scene t${i}`}><ExpertiseArt i={i} p={shifted} at={at} /></Stage>;
}

export default function PageArt({ kind }: { kind: ArtKind }) {
  if (kind === "about") return <Globe />;
  if (kind === "projects") return <Wall />;
  if (kind === "lab") return <Deck />;
  if (kind === "contact") return <Envelope />;
  if (kind === "web-apps") return <Scene i={0} />;
  if (kind === "ai") return <Scene i={1} />;
  return <Layers />;
}
