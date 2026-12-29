"use client";
import Link from "next/link";
import { useEffect, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { Magnetic } from "./HeroExtras";
import { Enter, Proof } from "./HeroFx";
import { profile, projects, stats } from "@/lib/data";

const words = ["perform", "convert", "scale", "stand out"];
const shown = projects.slice(0, 5);

/** The last word of the headline rolls over like a departure board. */
function Rotator({ still }: { still: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % words.length), 2600);
    return () => window.clearInterval(t);
  }, [still]);
  return (
    <span className="hx-rotator">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={words[i]} className="grad" initial={{ y: "90%", rotateX: -90, opacity: 0 }} animate={{ y: 0, rotateX: 0, opacity: 1 }}
          exit={{ y: "-90%", rotateX: 90, opacity: 0 }} transition={{ type: "spring", stiffness: 140, damping: 17 }}>
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Real projects in browser windows, stacked in 3D; the front one moves to the back in turn. */
function Stack({ still }: { still: boolean }) {
  const [front, setFront] = useState(0);
  const [paused, setPaused] = useState(false);
  const rx = useSpring(useMotionValue(6), { stiffness: 70, damping: 16 });
  const ry = useSpring(useMotionValue(-16), { stiffness: 70, damping: 16 });
  useEffect(() => {
    if (still || paused) return;
    const t = window.setInterval(() => setFront((n) => (n + 1) % shown.length), 3200);
    return () => window.clearInterval(t);
  }, [still, paused]);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    ry.set(-16 + ((e.clientX - b.left) / b.width - 0.5) * 18);
    rx.set(6 - ((e.clientY - b.top) / b.height - 0.5) * 14);
  };
  return (
    <div className="hx-stage" onPointerMove={move} onPointerEnter={() => setPaused(true)} onPointerLeave={() => { setPaused(false); rx.set(6); ry.set(-16); }}>
      <motion.div className="hx-3d" style={{ rotateX: rx, rotateY: ry }}>
        {shown.map((p, i) => {
          const place = (i - front + shown.length) % shown.length;
          return (
            <motion.div key={p.slug} className="hx-win" style={{ zIndex: shown.length - place }}
              initial={{ opacity: 0, x: 260, y: 0, z: -600 }}
              animate={{ opacity: place > 2 ? 0 : 1 - place * 0.16, x: place * 30, y: place * -46, z: place * -120 }}
              transition={{ type: "spring", stiffness: 90, damping: 17, delay: front === 0 ? 0.4 + place * 0.14 : 0 }}>
              <Link href={`/projects/${p.slug}`} tabIndex={place ? -1 : 0}>
                <span className="hx-bar"><i /><i /><i /><em>{p.url.replace(/^https?:\/\/|\/.*$/g, "")}</em></span>
                <img src={p.image} alt={`${p.name} website`} />
              </Link>
            </motion.div>
          );
        })}
        <div className="hx-code" aria-hidden="true">
          <span><b>const</b> site = {"{"}</span>
          <span>&nbsp;&nbsp;fast: <em>true</em>,</span>
          <span>&nbsp;&nbsp;responsive: <em>true</em>,</span>
          <span>{"}"}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={shown[front].slug} className="hx-name" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }}>
            <i />{shown[front].name}<small>{shown[front].category}</small>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default function HeroShowcase() {
  const still = !!useReducedMotion();
  const tech = ["Next.js", "React", "TypeScript", "Laravel", "Python", "Django", "Node.js", "Docker", "MySQL", "AI"];
  return (
    <section className="hx">
      <div className="hx-grid wrap">
        <div className="hx-copy">
          <Enter delay={0}><p className="pill hb-pill"><i />{profile.role} · {profile.location}</p></Enter>
          <Enter delay={0.15}>
            <h1 aria-label="Web products designed to perform">Web products<br />designed to<br /><Rotator still={still} /></h1>
          </Enter>
          <Enter delay={0.35}><p className="lead">Hi, I&apos;m {profile.name}. {profile.intro}</p></Enter>
          <Enter delay={0.5}>
            <div className="actions">
              <Magnetic><Link className="btn primary" href="/projects">View my work <span className="hb-arrow" aria-hidden="true">→</span></Link></Magnetic>
              <Magnetic><Link className="btn" href="/contact">Hire me</Link></Magnetic>
            </div>
          </Enter>
          <Proof items={stats.slice(0, 3)} />
        </div>
        <Stack still={still} />
      </div>
      <div className="hx-marquee" aria-hidden="true">
        <div>{[...tech, ...tech].map((t, i) => <span key={i}>{t}</span>)}</div>
      </div>
    </section>
  );
}
