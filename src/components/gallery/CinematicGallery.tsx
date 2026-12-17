"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { ScrollTrigger } from "@/lib/gsap";
import towersAtNight from "@/media/hero-night.png";
import type { GalleryItem } from "@/types/content";
import type { Cinema } from "./cinema-engine";
import { ImageViewer } from "./ImageViewer";

const REDUCED = "(prefers-reduced-motion: reduce)";

let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl === undefined) {
    const context = document.createElement("canvas").getContext("webgl2");
    webgl = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const canAnimate = () => !window.matchMedia(REDUCED).matches && hasWebGL();

const pad = (value: number) => String(value).padStart(2, "0");

const buttonClass =
  "cinema-button min-h-11 min-w-11 border border-highlight/35 bg-ink/70 px-4 text-xs transition-colors hover:border-highlight hover:text-highlight active:bg-page/10 aria-disabled:cursor-default aria-disabled:opacity-35";

/** The server and the no-motion, no-WebGL view: every photograph, in order. */
function StillGallery({ items }: { items: readonly GalleryItem[] }) {
  return (
    <ul className="mx-auto grid max-w-7xl gap-x-6 gap-y-10 px-5 pb-20 sm:px-8 md:grid-cols-2 lg:px-12">
      {items.map((item) => (
        <li key={item.id}>
          <figure>
            <MediaFrame
              image={item.image}
              alt={item.alt}
              tone="dark"
              className="aspect-[3/2] w-full"
              sizes="(min-width: 48rem) 50vw, 100vw"
            />
            <figcaption className="mt-3 text-sm">{item.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

export function CinematicGallery({ items }: { items: readonly GalleryItem[] }) {
  const capable = useSyncExternalStore(subscribe, canAnimate, () => false);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const cinematic = capable && !failed;
  const last = items.length - 1;
  const item = items[index];

  useEffect(() => {
    const track = trackRef.current;
    const host = hostRef.current;
    if (!cinematic || !track || !host) return;

    let cinema: Cinema | null = null;
    let cancelled = false;
    let starting = false;

    // The one scroll controller. It only reads progress; CSS `sticky` holds the stage.
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top 4.5rem",
      end: "bottom bottom",
      onUpdate: (self) => cinema?.setPosition(self.progress * last),
    });
    triggerRef.current = trigger;

    // Three.js is fetched only when the gallery is close.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || starting) return;
        starting = true;
        import("./cinema-engine")
          .then(({ createCinema }) => {
            if (cancelled) return;
            cinema = createCinema({
              host,
              photos: items.flatMap(({ image }) => {
                if (!image) return [];
                const { src, srcSet } = getImageProps({ src: image, alt: "", sizes: "100vw" }).props;
                return [{ src: String(src), srcSet }];
              }),
              onIndex: setIndex,
              onContextLost: () => setFailed(true),
            });
            cinema.setPosition(trigger.progress * last);
          })
          .catch(() => setFailed(true));
      },
      { rootMargin: "150% 0px" },
    );
    observer.observe(track);
    // The page just changed height, so other triggers must measure again.
    ScrollTrigger.refresh();

    return () => {
      cancelled = true;
      observer.disconnect();
      trigger.kill();
      triggerRef.current = null;
      cinema?.dispose();
    };
  }, [cinematic, items, last]);

  const goTo = (next: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const clamped = Math.max(0, Math.min(last, next));
    window.scrollTo({ top: trigger.start + ((trigger.end - trigger.start) * clamped) / last });
  };

  if (!cinematic) return <StillGallery items={items} />;

  return (
    // One screen for the first photograph, then a stretch of scroll for each further one.
    <div ref={trackRef} className="cinema-track" style={{ height: `calc(var(--stage, 100svh) + ${last} * var(--step, 75svh))` }}>
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Project photographs"
        className="cinema-stage sticky top-18 h-[calc(100svh-4.5rem)] overflow-hidden"
      >
        {/* Scenery only: the night view of the towers, seen through the glass. */}
        <div aria-hidden="true" className="cinema-backdrop">
          <Image src={towersAtNight} alt="" fill sizes="50vw" className="object-cover object-right" />
        </div>
        <div ref={hostRef} aria-hidden="true" className="cinema-host absolute inset-0" />

        <div className="cinema-top pointer-events-none absolute inset-x-0 top-0 flex justify-between px-5 pt-4 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] sm:px-8 lg:px-12">
          <p>Scroll to explore</p>
          <a href="#amenities" className="pointer-events-auto -my-3 flex min-h-11 items-center hover:text-highlight">
            Skip gallery ↓
          </a>
        </div>

        <div className="cinema-controls absolute inset-x-0 bottom-0 flex flex-col gap-1 px-5 pb-3 pt-6 sm:px-8 md:flex-row md:items-end md:gap-10 md:pt-2 lg:px-12">
          <div className="min-w-0 flex-1">
            <p aria-live="polite" aria-atomic="true" className="flex items-baseline gap-5">
              <span className="cinema-count shrink-0 whitespace-nowrap text-xs tabular-nums tracking-[0.18em] text-highlight">
                {pad(index + 1)} / {pad(items.length)}
              </span>
              <span className="cinema-caption font-display text-xl">{item.caption}</span>
              <span className="sr-only">. {item.alt}</span>
            </p>
            <input
              type="range"
              min={1}
              max={items.length}
              value={index + 1}
              onChange={(event) => goTo(Number(event.target.value) - 1)}
              aria-label="Choose a photograph"
              aria-valuetext={`${index + 1} of ${items.length}: ${item.caption}`}
              className="cinema-range"
              style={{ "--progress": `${(index / last) * 100}%` } as React.CSSProperties}
            />
          </div>
          <div className="flex gap-2 md:pb-1">
            <button type="button" aria-label="Previous image" aria-disabled={index === 0} onClick={() => goTo(index - 1)} className={buttonClass}>
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" aria-label="Next image" aria-disabled={index === last} onClick={() => goTo(index + 1)} className={buttonClass}>
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" onClick={() => setViewerIndex(index)} className={`${buttonClass} ml-auto md:ml-2`}>
              Expand image <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </div>

      {viewerIndex !== null && (
        <ImageViewer items={items} initialIndex={viewerIndex} onClose={() => setViewerIndex(null)} />
      )}
    </div>
  );
}
