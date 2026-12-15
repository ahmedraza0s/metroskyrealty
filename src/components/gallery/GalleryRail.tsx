"use client";

import { useRef, useState } from "react";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { Container } from "@/components/ui/Section";
import type { GalleryItem } from "@/types/content";
import { GalleryControls } from "./GalleryControls";

interface GalleryRailProps {
  items: readonly GalleryItem[];
  onOpen: (index: number) => void;
}

/** Scroll position that centres a slide. */
const offsetFor = (rail: HTMLElement, slide: HTMLElement) =>
  slide.offsetLeft - (rail.clientWidth - slide.offsetWidth) / 2;

/** Native scroll-snap rail: swipe and trackpad need no JavaScript. */
export function GalleryRail({ items, onOpen }: GalleryRailProps) {
  const railRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = () => Array.from(railRef.current?.children ?? []) as HTMLElement[];

  const handleScroll = () => {
    const rail = railRef.current;
    if (!rail) return;
    const distances = slides().map((slide) => Math.abs(offsetFor(rail, slide) - rail.scrollLeft));
    setActiveIndex(distances.indexOf(Math.min(...distances)));
  };

  const scrollToIndex = (index: number) => {
    const rail = railRef.current;
    const slide = slides()[index];
    if (!rail || !slide) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({ left: offsetFor(rail, slide), behavior: reduced ? "auto" : "smooth" });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const target = {
      ArrowLeft: activeIndex - 1,
      ArrowRight: activeIndex + 1,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const index = Math.max(0, Math.min(items.length - 1, target));
    // Keep focus with the image being shown.
    if (event.target !== railRef.current) {
      slides()[index]?.querySelector("button")?.focus({ preventScroll: true });
    }
    scrollToIndex(index);
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Project images" className="@container mt-10">
      <ul
        ref={railRef}
        tabIndex={0}
        aria-label="Images. Use the left and right arrow keys to browse."
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        className="relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-[7cqw] py-1 focus-visible:-outline-offset-2 [scrollbar-width:none] md:gap-6 md:px-[15cqw] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, index) => (
          <li key={item.id} className="w-[86cqw] shrink-0 snap-center md:w-[70cqw]">
            <figure>
              <button type="button" onClick={() => onOpen(index)} className="block w-full cursor-zoom-in text-left">
                <MediaFrame
                  image={item.image}
                  alt={item.alt}
                  className="aspect-[3/2] w-full lg:aspect-video lg:max-h-[68svh]"
                  sizes="(min-width: 48rem) 70vw, 86vw"
                />
                <span className="sr-only">View full screen</span>
              </button>
              <figcaption className="mt-4 text-sm text-ink-muted">{item.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <Container className="mt-6">
        <GalleryControls index={activeIndex} total={items.length} onChange={scrollToIndex} />
      </Container>
    </div>
  );
}
