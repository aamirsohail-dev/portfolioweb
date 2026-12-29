import Link from "next/link";
import { Gallery3D } from "@/components/Lazy3D";
import { CoverSlide, Cubes, HeroDepth, TechDrum } from "@/components/fx";
import { LaptopStory, PhoneStory, ShrinkStory } from "@/components/Stories";
import { Magnetic, SplitTitle } from "@/components/HeroExtras";
import { Enter, Proof, TechChips } from "@/components/HeroFx";
import HeroShowcase from "@/components/HeroShowcase";
import Journey from "@/components/Journey";
import { HorizontalScroll, Reveal, ScrollText, Section3D } from "@/components/motion";
import { Heading, ProjectCard } from "@/components/blocks";
import { LabShowcase, Portal, ServiceWheel, StatsDeal } from "@/components/Scenes";
import { profile, projects, stats } from "@/lib/data";

// "showcase": words beside a 3D project stack. "classic": centred words above the spinning ring.
const HERO: "showcase" | "classic" = "showcase";

export default function Home() {
  return (
    <>
      {HERO === "showcase" ? <HeroShowcase /> : (
        <section className="hero">
          <HeroDepth>
              <Enter delay={0}><p className="pill hb-pill"><i />{profile.role} · {profile.location}</p></Enter>
              <SplitTitle lead="Web products designed to" accent="perform" />
              <Enter delay={0.9}><p className="lead">Hi, I&apos;m {profile.name}. {profile.intro}</p></Enter>
              <Enter delay={1.15}>
                <div className="actions">
                <Magnetic><Link className="btn primary" href="/projects">View my work <span className="hb-arrow" aria-hidden="true">→</span></Link></Magnetic>
                <Magnetic><Link className="btn" href="/contact">Hire me</Link></Magnetic>
              </div>
              </Enter>
              <Proof items={stats.slice(0, 3)} />
          </HeroDepth>
          <div className="hb-glow" aria-hidden="true" />
          <TechChips />
          <Gallery3D />
          <p className="hint">Drag to spin · click a screen to open it</p>
        </section>
      )}

      <TechDrum />

      <section className="wrap statement-wrap">
        <Cubes />
        <ScrollText text="I turn ideas into websites that load fast, look sharp on every screen and make it easy for your customers to take the next step." />
      </section>

      <StatsDeal />

      <PhoneStory />

      <HorizontalScroll header={<Heading kicker="Portfolio" title="Selected work" text="Websites delivered for businesses across travel, food, retail and more." />}>
        {projects.slice(0, 6).map((p) => <CoverSlide key={p.slug}><ProjectCard p={p} /></CoverSlide>)}
        <Link className="card more" href="/projects">All {projects.length} projects →</Link>
      </HorizontalScroll>

      <LaptopStory />

      <ServiceWheel />

      <ShrinkStory />

      <Journey />

      <Section3D>
        <Heading kicker="Lab" title="Products and tools" text="Platforms, AI tools and utilities beyond client websites." />
        <LabShowcase limit={4} />
        <p className="after"><Link className="btn" href="/lab">See the whole lab</Link></p>
      </Section3D>

      <Portal />
    </>
  );
}
