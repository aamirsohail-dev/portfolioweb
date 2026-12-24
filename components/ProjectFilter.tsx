"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ProjectCard } from "./blocks";
import Scroll3D from "./Scroll3D";
import { column } from "@/lib/column";
import { projects } from "@/lib/data";

const categories = ["All", ...new Set(projects.map((p) => p.category))];

export default function ProjectFilter() {
  const [cat, setCat] = useState("All");
  return (
    <section className="wrap">
      <div className="filters">
        {categories.map((c) => <button key={c} className={c === cat ? "btn primary" : "btn"} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <motion.div layout className="grid">
        <AnimatePresence mode="popLayout">
          {projects.filter((p) => cat === "All" || p.category === cat).map((p) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0, scale: 0.85, rotateY: -25 }} animate={{ opacity: 1, scale: 1, rotateY: 0 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.45 }}>
              <Scroll3D effect={column(projects.indexOf(p))}><ProjectCard p={p} /></Scroll3D>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
