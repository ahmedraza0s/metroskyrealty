"use client";

import { useEffect, useRef } from "react";
import { heroCopy } from "@/content/hero";
import { gsap } from "@/lib/gsap";

/** The headline as its two lines, so each can be revealed on its own. The last word keeps the accent. */
const LINES = [
  { id: "a", words: ["A", "Better", "Place"], accent: null },
  { id: "b", words: ["to", "Call"], accent: "Home." },
] as const;

/** The tagline, one sentence to a line. */
const SENTENCES = heroCopy.tagline.split(/(?<=\.) /);

/** Wait this long after the opening starts to lift, so the text arrives as the building comes clear. */
const AFTER_OPENING = 0.85;

/**
 * The hero's text block: a small label, the headline in two lines, then the tagline. Each part is
 * revealed through its own mask with a short rise, in order. The text is plain and visible without
 * JavaScript or with reduced motion; with the opening up it waits hidden, and plays as the opening lifts.
 */
export function HeroHeading() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const html = document.documentElement;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const eyebrow = q(".hero-eyebrow");
      const rule = q(".hero-eyebrow-rule");
      const lines = q(".hero-line-inner");
      const support = q(".hero-support-line");

      // Everything waits in its starting pose, in step with the CSS that hides it while the opening is up.
      gsap.set(eyebrow, { opacity: 0, x: -14 });
      gsap.set(rule, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(lines, { yPercent: 108, opacity: 0, clipPath: "inset(0 0 100% 0)" });
      gsap.set(support, { yPercent: 110, opacity: 0 });

      const timeline = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .to(rule, { scaleX: 1, duration: 1, ease: "power3.inOut" }, 0)
        .to(eyebrow, { opacity: 1, x: 0, duration: 1.1 }, 0.1)
        // "A Better Place" first, then "to Call Home."
        .to(lines[0], { yPercent: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 1.35 }, 0.35)
        .to(lines[1], { yPercent: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 1.35 }, 0.62)
        .to(support, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: "power3.out" }, 1.15);

      let played = false;
      const play = () => {
        if (played) return;
        played = true;
        observer.disconnect();
        gsap.delayedCall(AFTER_OPENING, () => timeline.play());
      };
      // Plays once the opening has begun to lift, or at once when there is no opening.
      const check = () => {
        const state = html.getAttribute("data-intro");
        if (state === null) {
          played = true;
          timeline.play();
        } else if (state === "leaving") play();
      };
      const observer = new MutationObserver(check);
      observer.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
      check();

      return () => observer.disconnect();
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="hero-title">
      <p className="hero-eyebrow flex items-center gap-4 text-[0.6875rem] font-semibold uppercase tracking-[0.3em] sm:text-xs sm:tracking-[0.32em]">
        <span aria-hidden="true" className="hero-eyebrow-rule h-px w-10 shrink-0 bg-highlight" />
        {heroCopy.eyebrow}
      </p>
      <h1 id="hero-title" className="hero-headline mt-5 text-hero leading-[1.06] tracking-[-0.012em] [@media(max-aspect-ratio:13/10)]:text-[clamp(2.5rem,7vw,4.25rem)]">
        {LINES.map((line, index) => (
          <span key={line.id}>
            {index > 0 && " "}
            {/* A mask: padding keeps descenders inside it, the negative margin keeps the lines where they were. */}
            <span className="hero-line -mx-[0.15em] -mb-[0.22em] -mt-[0.1em] block overflow-hidden px-[0.15em] pb-[0.22em] pt-[0.1em]">
              <span className="hero-line-inner block">
                {line.words.join(" ")}
                {line.accent && (
                  <>
                    {" "}
                    <span className="hero-accent">{line.accent}</span>
                  </>
                )}
              </span>
            </span>
          </span>
        ))}
      </h1>
      <p className="hero-support mt-6 max-w-md text-base leading-[1.75] sm:text-[1.0625rem] sm:leading-[1.8]">
        {SENTENCES.map((sentence) => (
          <span key={sentence} className="block overflow-hidden">
            <span className="hero-support-line block">{sentence}</span>
          </span>
        ))}
      </p>
    </div>
  );
}
