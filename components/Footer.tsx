"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Logo from "./Logo";
import { profile, services, socials } from "@/lib/data";

const pages = [["Home", "/"], ["About", "/about"], ["Services", "/services"], ["Projects", "/projects"], ["Gallery", "/gallery"], ["Lab", "/lab"], ["Contact", "/contact"]];

/** The time where I work, so clients abroad know when to expect a reply. */
function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit" }).format(new Date()));
    tick();
    const t = window.setInterval(tick, 15000);
    return () => window.clearInterval(t);
  }, []);
  return <p className="ft-time"><i />{time || "--:--"} in Islamabad</p>;
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <button className="ft-copy" onClick={() => navigator.clipboard?.writeText(profile.email).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); })}>
      <span>{profile.email}</span><b aria-live="polite">{copied ? "Copied ✓" : "Copy"}</b>
    </button>
  );
}

export default function Footer() {
  return (
    <footer className="ft">
      <div className="ft-horizon" aria-hidden="true"><i /></div>
      <div className="wrap ft-grid">
        <div className="ft-about">
          <Link href="/" className="logo" aria-label="Aamir Sohail, home"><Logo /></Link>
          <p>I design and build websites, web apps and AI-powered tools.</p>
          <LocalTime />
        </div>
        <nav aria-label="Footer">
          <h4>Explore</h4>
          {pages.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <nav aria-label="Services">
          <h4>Services</h4>
          {services.slice(0, 6).map((s) => <Link key={s.slug} href={`/services/${s.slug}`}>{s.title}</Link>)}
        </nav>
        <div>
          <h4>Say hello</h4>
          <CopyEmail />
          <a href={`https://wa.me/${profile.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp {profile.phone}</a>
          <div className="ft-social">
            {socials.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a>)}
          </div>
        </div>
      </div>
      <motion.p className="ft-name" aria-hidden="true" initial="down" whileInView="up" viewport={{ amount: 0.3 }} transition={{ staggerChildren: 0.05 }}>
        {[..."AAMIR SOHAIL"].map((ch, i) => (
          <motion.span key={i} variants={{ down: { y: "105%", rotateX: -80 }, up: { y: 0, rotateX: 0, transition: { type: "spring", stiffness: 120, damping: 14 } } }}>
            {ch === " " ? "\u00a0" : ch}
          </motion.span>
        ))}
      </motion.p>
      <div className="wrap ft-bottom">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top <b aria-hidden="true">↑</b></button>
      </div>
    </footer>
  );
}
