"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll } from "motion/react";
import { process } from "@/lib/data";
import { useTheme } from "./useTheme";

const Road3D = dynamic(() => import("./Road3D"), { ssr: false });

/** Scrolling drives the camera down a coast road; each stretch is one step of the work. */
export default function Journey() {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, { margin: "200px" });
  const { theme } = useTheme();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => setStep(Math.min(process.length - 1, Math.floor(p * process.length))));
  const s = process[step];
  return (
    <section ref={ref} className="journey" aria-label="How I work">
      <div className={`journey-stick ${theme}`}>
        <Road3D progress={scrollYProgress} theme={theme === "light" ? "light" : "dark"} active={active} />
        <div className="journey-title"><p className="kicker">Process</p><h2>From idea to launch</h2><p className="sub">Scroll to drive through each stage.</p></div>
        <AnimatePresence mode="wait">
          <motion.div key={step} className="journey-card"
            initial={{ opacity: 0, rotateX: -70, y: 40 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0, rotateX: 60, y: -30 }}
            transition={{ duration: 0.35 }} style={{ transformPerspective: 800 }}>
            <b>0{step + 1} / 0{process.length}</b>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            {step === process.length - 1 && <Link className="btn primary" href="/contact">Start your project</Link>}
          </motion.div>
        </AnimatePresence>
        <motion.i className="journey-bar" style={{ scaleX: scrollYProgress }} />
      </div>
    </section>
  );
}
