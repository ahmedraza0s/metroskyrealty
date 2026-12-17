"use client";

import { useEffect, useRef, useState } from "react";
import { HeroHeading } from "@/components/sections/HeroHeading";
import { frameUrl, heroCopy, heroSequence } from "@/content/hero";
import { createFrameSequence } from "@/lib/frame-sequence";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";

const SMALL_SCREEN = "(max-width: 767px)";
/** The stacked composition in globals.css: its stage is held by CSS `sticky`, so nothing moves it. */
const STACKED = "(max-width: 63.99rem) and (max-aspect-ratio: 13/10)";
/**
 * The frame (zero-based) from which the lettering is light. The sequence opens on the deep blue
 * hour (frame 30), where light lettering already reads best, so this is the first frame.
 */
const NIGHT_FRAME = 0;

/**
 * Evening-to-night hero: a held canvas whose frame follows scroll position.
 * Without JavaScript, or with reduced motion, the CSS-selected still remains
 * and nothing is pinned.
 */
export function CinematicHero() {
  const trackRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const pin = pinRef.current;
    const canvas = canvasRef.current;
    if (!track || !pin || !canvas) return;
    // Respect data saver: keep the still rather than downloading the sequence.
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;

    const mm = gsap.matchMedia();
    mm.add({ motion: MOTION_OK, small: SMALL_SCREEN, stacked: STACKED }, (context) => {
      const { motion, small, stacked } = context.conditions as { motion: boolean; small: boolean; stacked: boolean };
      if (!motion) return;
      // Adds the scroll length for the sticky stage, before it is measured.
      if (stacked) track.toggleAttribute("data-scrub", true);

      const set = small ? heroSequence.mobile : heroSequence.desktop;
      canvas.width = set.width;
      canvas.height = set.height;
      // Scroll plays frames `start` to the last one. `span` is that stretch as a share of the whole
      // sequence, so every frame keeps the scroll distance it always had.
      const frames = set.count - set.start;
      const span = (frames - 1) / (set.count - 1);
      const nightAt = (NIGHT_FRAME - set.start) / (frames - 1);
      track.style.setProperty("--hero-span", span.toFixed(4));

      const sequence = createFrameSequence({
        urls: Array.from({ length: frames }, (_, index) => frameUrl(set, set.start + index)),
        canvas,
        onProgress: (loaded, total) => setProgress(loaded / total),
      });

      const update = (self: ScrollTrigger) => {
        sequence.seek(Math.round(self.progress * (frames - 1)));
        // Read only by the portrait composition, for the night sky, in terms of the whole sequence so
        // the sky stays matched to the frame. The building never moves.
        pin.style.setProperty("--hero-progress", ((set.start + self.progress * (frames - 1)) / (set.count - 1)).toFixed(3));
        pin.toggleAttribute("data-night", self.progress >= nightAt);
      };
      const trigger = ScrollTrigger.create({
        trigger: stacked ? track : pin,
        start: "top top",
        end: stacked ? () => `+=${track.offsetHeight - pin.offsetHeight}` : `+=${((small ? 220 : 300) * span).toFixed(1)}%`,
        pin: !stacked,
        // Measured before the triggers further down the page, which it pushes.
        refreshPriority: 1,
        onUpdate: update,
        onRefresh: update,
      });
      update(trigger);
      ScrollTrigger.refresh();

      return () => {
        sequence.destroy();
        track.removeAttribute("data-scrub");
        track.style.removeProperty("--hero-span");
        // data-night stays: the sequence opens on the blue hour, so the lettering is never the day colour.
        pin.style.removeProperty("--hero-progress");
        delete canvas.dataset.frame;
        // Resizing clears the canvas, so the still beneath shows again.
        canvas.width = 0;
        setProgress(null);
      };
    });

    return () => mm.revert();
  }, []);

  const { desktop, mobile, alt } = heroSequence;
  const loading = progress !== null && progress < 1;

  return (
    <section ref={trackRef} className="hero-track" aria-labelledby="hero-title">
      {/* On wide screens GSAP wraps the pinned element, so React keeps the section as its parent. */}
      {/* data-night from the start: the sequence now opens on the deep blue hour, where light lettering reads best. */}
      <div ref={pinRef} data-night="" className="hero-stage relative h-svh min-h-120 overflow-hidden">
        <div className="hero-frame">
          <picture>
            <source
              media={`(prefers-reduced-motion: reduce) and ${SMALL_SCREEN}`}
              srcSet={frameUrl(mobile, mobile.count - 1)}
            />
            <source media="(prefers-reduced-motion: reduce)" srcSet={frameUrl(desktop, desktop.count - 1)} />
            <source media={SMALL_SCREEN} srcSet={frameUrl(mobile, mobile.start)} />
            {/* A plain img: it must be the same pixels as the first canvas frame. */}
            <img src={frameUrl(desktop, desktop.start)} alt={alt} fetchPriority="high" className="size-full" />
          </picture>
          <canvas ref={canvasRef} width={0} height={0} aria-hidden="true" className="absolute inset-0 size-full" />
        </div>

        <HeroHeading />

        <p className="hero-disclaimer text-[0.625rem] font-semibold uppercase tracking-[0.18em]">{heroCopy.disclaimer}</p>

        <p className="hero-scroll flex items-center gap-3 text-[0.625rem] font-semibold uppercase tracking-[0.24em]">
          <span aria-hidden="true" className="h-8 w-px bg-highlight" />
          Scroll to explore
        </p>

        {loading && (
          <div className="absolute inset-x-0 bottom-0">
            <p className="sr-only">Loading the evening-to-night sequence</p>
            <div
              role="progressbar"
              aria-label="Sequence loading"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              className="h-1 origin-left bg-highlight"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
