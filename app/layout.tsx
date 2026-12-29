import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { CursorGlow } from "@/components/HeroExtras";
import Smooth from "@/components/Smooth";
import "lenis/dist/lenis.css";
import { MotionRoot } from "@/components/motion";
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
          <Footer />
        </MotionRoot>
      </body>
    </html>
  );
}
