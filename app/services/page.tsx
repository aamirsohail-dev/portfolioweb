import type { Metadata } from "next";
import { CTA, PageHero, Process, ServiceGrid } from "@/components/blocks";
import Scroll3D from "@/components/Scroll3D";
import { faqs } from "@/lib/data";

export const metadata: Metadata = { title: "Services" };

export default function Services() {
  return (
    <>
      <PageHero kicker="Services" title="Design, development and performance" text="Custom, responsive websites and web apps, from the first sketch to launch." art="layers" />
      <section className="wrap"><ServiceGrid /></section>
      <Process />
      <section className="wrap narrow">
        <p className="kicker">FAQ</p>
        {faqs.map((f, i) => (
          <Scroll3D key={f.q} effect={i % 2 ? "right" : "left"}><details className="card"><summary>{f.q}</summary><p>{f.a}</p></details></Scroll3D>
        ))}
      </section>
      <CTA />
    </>
  );
}
