"use client";
import Link from "next/link";
import Logo from "./Logo";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, useScroll } from "motion/react";
import { useTheme } from "./useTheme";

const links = [["/", "Home"], ["/about", "About"], ["/services", "Services"], ["/projects", "Projects"], ["/gallery", "Gallery"], ["/lab", "Lab"], ["/contact", "Contact"]];

export default function Nav() {
  const path = usePathname();
  const { toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  return (
    <header className="nav">
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <Link href="/" className="logo" onClick={() => setOpen(false)} aria-label="Aamir Sohail, home"><Logo /></Link>
      <nav className={open ? "open" : ""}>
        {links.map(([href, label]) => {
          const on = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link key={href} href={href} className={on ? "on" : ""} onClick={() => setOpen(false)}>
              {on && <motion.i layoutId="pill" />}
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="tools">
        <button className="icon" onClick={toggle} aria-label="Switch light or dark mode"><span className="sun">☀</span><span className="moon">☾</span></button>
        <button className="icon menu" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? "✕" : "☰"}</button>
      </div>
    </header>
  );
}
