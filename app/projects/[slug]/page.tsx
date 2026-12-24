import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CTA } from "@/components/blocks";
import { Reveal, Tilt } from "@/components/motion";
import Scroll3D from "@/components/Scroll3D";
import { projects } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: projects.find((p) => p.slug === slug)?.name };
}

export default async function Project({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  return (
    <>
      <section className="wrap case">
        <Reveal>
          <p className="kicker">{p.category}</p>
          <h1>{p.name}</h1>
          <p className="lead">{p.summary}</p>
          <div className="actions">
            <a className="btn primary" href={p.url} target="_blank" rel="noreferrer">Visit live site ↗</a>
            <Link className="btn" href="/projects">All projects</Link>
          </div>
        </Reveal>
        <Scroll3D effect="stand">
          <Tilt className="browser">
            <div className="bar"><i /><i /><i /></div>
            <Image src={p.image} alt={`${p.name} website`} width={1200} height={700} preload />
          </Tilt>
        </Scroll3D>
        <Link className="next" href={`/projects/${next.slug}`}><small>Next project</small>{next.name} →</Link>
      </section>
      <CTA />
    </>
  );
}
