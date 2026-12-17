import { siteConfig } from "@/lib/site";

/** Frame sequences built by `scripts/extract-hero-frames.mjs` from the final hero video (evening to night). */
export interface FrameSet {
  path: string;
  count: number;
  width: number;
  height: number;
  /**
   * Zero-based index of the frame the hero opens on. The frames before it (the golden-hour sunset)
   * stay on disk unchanged but are not shown; scrolling plays this frame through the last one.
   */
  start: number;
}

const count = 112;
/** Frame 40 of the sequence: the deep blue hour, with the sunset glow almost gone from the sky. */
const start = 39;

export const heroSequence = {
  alt: "Architectural visualisation of the project building, changing from evening to night as the lights come on",
  desktop: { path: "/hero/desktop", count, width: 1280, height: 720, start },
  mobile: { path: "/hero/mobile", count, width: 854, height: 480, start },
} as const satisfies { alt: string; desktop: FrameSet; mobile: FrameSet };

export const frameUrl = (set: FrameSet, index: number) =>
  `${set.path}/frame-${String(index + 1).padStart(4, "0")}.webp`;

/** Temporary copy supplied for review; not yet approved by the client. */
export const heroCopy = {
  eyebrow: siteConfig.name,
  heading: "A Better Place to Call Home.",
  tagline: "Thoughtfully designed spaces. A more meaningful way of living.",
  /** Shown on the picture: it is a visualisation, not a photograph. */
  disclaimer: "Artist’s impression",
} as const;
