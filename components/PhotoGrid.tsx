"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Reveal } from "@/components/motion";

type Photo = { src: string; title: string };

// The new image comes in from the side you are heading to; the old one leaves the other way.
const slide = {
  enter: (dir: number) => ({ x: dir * 80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -80, opacity: 0 }),
};

export default function PhotoGrid({ images }: { images: Photo[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const swipe = useRef(0);
  const [dir, setDir] = useState(0);
  const current = images[index];
  const step = (by: number) => {
    setDir(by);
    setIndex((i) => (i + by + images.length) % images.length);
  };
  const open = (i: number) => {
    setDir(0);
    setIndex(i);
    dialog.current?.showModal();
  };

  return (
    <>
      <section className="wrap photo-grid">
        {images.map((img, i) => (
          <Reveal key={img.src} delay={(i % 3) * 0.1}>
            <figure className="card">
              <button onClick={() => open(i)} aria-label={`View ${img.title}`}>
                <Image src={img.src} alt={img.title} width={800} height={600} />
              </button>
              <figcaption>{img.title}</figcaption>
            </figure>
          </Reveal>
        ))}
      </section>
      {/* A native dialog: Esc closes it and focus stays inside. */}
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Image preview"
        data-lenis-prevent
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const moved = e.changedTouches[0].clientX - swipe.current;
          if (Math.abs(moved) > 50) step(moved > 0 ? -1 : 1);
        }}
      >
        {current && (
          <>
            <div className="lb-stage">
              <MotionConfig reducedMotion="user">
                <AnimatePresence initial={false} custom={dir}>
                  <motion.div key={current.src} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.35, ease: "easeOut" }}>
                    <Image src={current.src} alt={current.title} fill sizes="100vw" loading="eager" />
                  </motion.div>
                </AnimatePresence>
              </MotionConfig>
              {/* Load the neighbours early so sliding never waits on the network. */}
              {[-1, 1].map((by) => {
                const next = images[(index + by + images.length) % images.length];
                return <Image key={by} className="lb-preload" src={next.src} alt="" fill sizes="100vw" loading="eager" />;
              })}
            </div>
            <p aria-live="polite">{current.title} <span>{index + 1} / {images.length}</span></p>
            <button className="lb-close" onClick={() => dialog.current?.close()} aria-label="Close">✕</button>
            <button className="lb-prev" onClick={() => step(-1)} aria-label="Previous image">‹</button>
            <button className="lb-next" onClick={() => step(1)} aria-label="Next image">›</button>
          </>
        )}
      </dialog>
    </>
  );
}
