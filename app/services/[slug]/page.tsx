import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CTA, PageHero } from "@/components/blocks";
import Scroll3D from "@/components/Scroll3D";
import { services } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: services.find((s) => s.slug === slug)?.title };
}

export default async function Service({ params }: Props) {
  const { slug } = await params;
  const i = services.findIndex((s) => s.slug === slug);
  if (i < 0) notFound();
  const s = services[i];
  return (
    <>
      <PageHero kicker="Service" title={s.title} text={s.text} art={s.slug === "web-apps" || s.slug === "ai" ? s.slug : "layers"} />
      <section className="wrap">
        <h2>What you get</h2>
        <div className="grid points">
          {s.points.map((p, n) => <Scroll3D key={p} effect="deal"><div className="card stat"><strong className="grad">0{n + 1}</strong><span>{p}</span></div></Scroll3D>)}
        </div>
        <div className="actions">
          <Link className="btn primary" href="/contact">Ask about this service</Link>
          <Link className="btn" href="/services">All services</Link>
        </div>
      </section>
      <CTA />
    </>
  );
}
