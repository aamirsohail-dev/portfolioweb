import Link from "next/link";
import { Gallery3D } from "@/components/Lazy3D";
import { CoverSlide, Cubes, HeroDepth, TechDrum } from "@/components/fx";
import { LaptopStory, PhoneStory, ShrinkStory } from "@/components/Stories";
import { Magnetic, SplitTitle } from "@/components/HeroExtras";
import Journey from "@/components/Journey";
import { HorizontalScroll, Reveal, ScrollText, Section3D } from "@/components/motion";
import { Heading, ProjectCard } from "@/components/blocks";
import { LabShowcase, Portal, ServiceWheel, StatsDeal } from "@/components/Scenes";
import { profile, projects } from "@/lib/data";

export default function Home() {
  return (
    <>
      <section className="hero">
        <HeroDepth>
          <Reveal>
            <p className="pill">{profile.role} · {profile.location}</p>
            <SplitTitle lead="Web products designed to" accent="perform" />
            <p className="lead">Hi, I&apos;m {profile.name}. {profile.intro}</p>
            <div className="actions">
              <Magnetic><Link className="btn primary" href="/projects">View my work</Link></Magnetic>
              <Magnetic><Link className="btn" href="/contact">Hire me</Link></Magnetic>
            </div>
          </Reveal>
        </HeroDepth>
        <Gallery3D />
        <p className="hint">Drag to spin · click a screen to open it</p>
      </section>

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
