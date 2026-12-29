import type { Metadata } from "next";
import Link from "next/link";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import Nav from "@/components/Nav";
import Logo from "@/components/Logo";
import { CursorGlow } from "@/components/HeroExtras";
import Smooth from "@/components/Smooth";
import "lenis/dist/lenis.css";
import { MotionRoot } from "@/components/motion";
import { profile, socials } from "@/lib/data";
import "./globals.css";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" });
const head = Outfit({ subsets: ["latin"], variable: "--font-head" });

export const metadata: Metadata = {
  title: { default: "Aamir Sohail — Full-Stack Web Developer", template: "%s — Aamir Sohail" },
  description: "Aamir Sohail is a web developer in Islamabad building fast, modern websites with React, Next.js and Laravel.",
};

// runs before the first paint so the saved theme never flashes
const theme = `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${body.variable} ${head.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>
        <MotionRoot>
          <Smooth />
          <Nav />
          <CursorGlow />
          <main>{children}</main>
          <footer className="wrap">
            <div><Link href="/" className="logo"><Logo /></Link><p>{profile.role} · {profile.location}</p></div>
            <div className="links">
              <a href={`mailto:${profile.email}`}>Email</a>
              {socials.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}
            </div>
            <p>© {new Date().getFullYear()} {profile.name}</p>
          </footer>
        </MotionRoot>
      </body>
    </html>
  );
}
