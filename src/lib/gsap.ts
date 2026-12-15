"use client";

/**
 * Single entry point for GSAP. Import from here, never from "gsap" directly,
 * so plugins are registered once.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/** Wrap animations in gsap.matchMedia() with this query. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger };
