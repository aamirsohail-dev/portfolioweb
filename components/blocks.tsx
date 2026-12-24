import Image from "next/image";
import Link from "next/link";
import { Cubes } from "./fx";
import Scroll3D, { HeroDrift } from "./Scroll3D";
import { column } from "@/lib/column";
import { Reveal, Section3D, Tilt } from "./motion";
import PageArt, { type ArtKind } from "./PageArt";
import { lab, process, projects, services, stats } from "@/lib/data";
import { Counter } from "./motion";

export function Heading({ kicker, title, text }: { kicker: string; title: string; text?: string }) {
  return (
    <Reveal className="head" from="zoom">
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
      {text && <p className="sub">{text}</p>}
    </Reveal>
  );
}

export function PageHero({ kicker, title, text, art }: { kicker: string; title: string; text: string; art: ArtKind }) {
  return (
    <HeroDrift
      text={
        <Reveal>
          <p className="kicker">{kicker}</p>
          <h1>{title}</h1>
          <p className="lead">{text}</p>
        </Reveal>
      }
      art={<PageArt kind={art} />}
    />
  );
}

export function Stats() {
  return (
    <section className="wrap stats">
      {stats.map((s, i) => (
        <Reveal key={s.label} delay={i * 0.12} from="flip">
          <div className="card stat"><strong className="grad"><Counter to={s.value} suffix={s.suffix} /></strong><span>{s.label}</span></div>
        </Reveal>
      ))}
    </section>
  );
}

export function ServiceGrid({ limit }: { limit?: number }) {
  return (
    <div className="bento">
      {services.slice(0, limit).map((s, i) => (
        <Scroll3D key={s.slug} effect={column(i)}>
          <Tilt className="service">
            <Link href={`/services/${s.slug}`}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <em>Learn more →</em>
            </Link>
          </Tilt>
        </Scroll3D>
      ))}
    </div>
  );
}

export function ProjectCard({ p }: { p: (typeof projects)[number] }) {
  return (
    <Tilt className="project">
      <Link href={`/projects/${p.slug}`}>
        <div className="shot"><Image src={p.image} alt={`${p.name} website`} fill sizes="(max-width: 700px) 100vw, 600px" /></div>
        <div className="meta">
          <div><h3>{p.name}</h3><p>{p.category}</p></div>
          <b aria-hidden="true">→</b>
        </div>
      </Link>
    </Tilt>
  );
}

/** Cards that stack on top of each other as you scroll. */
export function Process() {
  return (
    <section className="wrap">
      <Heading kicker="Process" title="From idea to launch" text="Four clear steps, with you involved at each one." />
      <div className="stack">
        {process.map((p, i) => (
          <div key={p.title} className="card step" style={{ top: `${100 + i * 22}px` }}>
            <b className="grad">0{i + 1}</b>
            <div><h3>{p.title}</h3><p>{p.text}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function LabGrid({ limit }: { limit?: number }) {
  return (
    <div className="grid">
      {lab.filter((l) => l.show).slice(0, limit).map((l, i) => (
        <Reveal key={l.name} delay={(i % 3) * 0.12} from="flip">
          <Tilt className="lab">
            <div className={`cover c${i % 4}`}><span>{l.name.split(" ").map((w) => w[0]).join("").slice(0, 3)}</span></div>
            <small>{l.kind}</small>
            <h3>{l.name}</h3>
            <p>{l.text}</p>
            <ul className="chips">{l.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          </Tilt>
        </Reveal>
      ))}
    </div>
  );
}

export function CTA() {
  return (
    <Section3D>
        <div className="cta">
          <Cubes />
          <h2>Let&apos;s build your next product</h2>
          <p>Share your goals and I&apos;ll reply with clear next steps.</p>
          <Link className="btn light" href="/contact">Start a project</Link>
        </div>
    </Section3D>
  );
}
