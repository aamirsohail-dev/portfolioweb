import type { Metadata } from "next";
import Image from "next/image";
import { CTA, Heading, PageHero, Stats } from "@/components/blocks";
import { Section3D, Tilt, Timeline } from "@/components/motion";
import Scroll3D from "@/components/Scroll3D";
import { column } from "@/lib/column";
import { profile, skills, timeline } from "@/lib/data";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <>
      <PageHero kicker="About me" title="Developer with a designer’s eye" text={profile.about} art="about" />
      <Stats />
      <section className="wrap">
        <Scroll3D effect="stand">
          <Tilt className="portrait"><Image src="/avatar.png" alt={profile.name} width={1200} height={725} preload /></Tilt>
        </Scroll3D>
      </section>
      <section className="wrap">
        <Heading kicker="Skills" title="Technical expertise" />
        <div className="grid skills">
          {skills.map((g, i) => (
            <Scroll3D key={g.group} effect={column(i)}>
              <div className="card skill">
                <b className="grad">0{i + 1}</b>
                <h3>{g.group}</h3>
                <ul className="chips">{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            </Scroll3D>
          ))}
        </div>
      </section>
      <Section3D>
        <Heading kicker="Journey" title="Education and awards" />
        <Timeline items={timeline} />
      </Section3D>
      <CTA />
    </>
  );
}
