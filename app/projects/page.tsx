import type { Metadata } from "next";
import { CTA, PageHero } from "@/components/blocks";
import ProjectFilter from "@/components/ProjectFilter";

export const metadata: Metadata = { title: "Projects" };

export default function Projects() {
  return (
    <>
      <PageHero kicker="Portfolio" title="Client websites" text="Filter by industry and open any project to see more." art="projects" />
      <ProjectFilter />
      <CTA />
    </>
  );
}
