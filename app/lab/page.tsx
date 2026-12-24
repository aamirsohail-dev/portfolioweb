import type { Metadata } from "next";
import { CTA, PageHero } from "@/components/blocks";
import { LabShowcase } from "@/components/Scenes";

export const metadata: Metadata = { title: "Lab" };

export default function Lab() {
  return (
    <>
      <PageHero kicker="Lab" title="Products and tools" text="Platforms, AI tools and utilities beyond client websites." shape={3} />
      <section className="wrap"><LabShowcase /></section>
      <CTA />
    </>
  );
}
