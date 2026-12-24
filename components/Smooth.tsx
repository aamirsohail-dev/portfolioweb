"use client";
import { ReactLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";

/** Eases mouse-wheel scrolling so every scroll animation moves smoothly. */
export default function Smooth() {
  return useReducedMotion() ? null : <ReactLenis root options={{ lerp: 0.09, wheelMultiplier: 0.9 }} />;
}
