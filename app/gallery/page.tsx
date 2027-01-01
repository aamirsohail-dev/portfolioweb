import type { Metadata } from "next";
import { CTA, PageHero } from "@/components/blocks";
import PhotoGrid from "@/components/PhotoGrid";

export const metadata: Metadata = { title: "Gallery" };

// Dummy images. To use real ones, put them in public/gallery and update this list.
const images = [1, 2, 3, 4, 5, 6].map((n) => ({ src: `/gallery/g-${n}.svg`, title: `Sample ${n}` }));

export default function Gallery() {
  return (
    <>
      <PageHero kicker="Gallery" title="A look at my work" text="Screens and visuals from my projects." art="layers" />
      <PhotoGrid images={images} />
      <CTA />
    </>
  );
}
