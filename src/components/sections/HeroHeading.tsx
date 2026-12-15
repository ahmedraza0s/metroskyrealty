import { heroCopy } from "@/content/hero";

/** Sequence: eyebrow, then the heading word by word, then the tagline. */
const EYEBROW_DELAY = 150;
const HEADING_DELAY = 400;
const WORD_STAGGER = 110;

/**
 * The hero's text block. The entrance is CSS, independent of the scroll-driven
 * frames, and needs no JavaScript: each part rises from behind its own mask.
 */
export function HeroHeading() {
  const words = heroCopy.heading.split(" ");
  const taglineDelay = HEADING_DELAY + words.length * WORD_STAGGER + 200;

  return (
    <div className="hero-title">
      <p
        className="flex animate-label-settle items-center gap-4 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] sm:text-xs sm:tracking-[0.28em]"
        style={{ animationDelay: `${EYEBROW_DELAY}ms` }}
      >
        <span aria-hidden="true" className="h-px w-10 shrink-0 bg-highlight" />
        {heroCopy.eyebrow}
      </p>
      <h1 id="hero-title" className="mt-4 text-[clamp(2.5rem,min(3.9vw,8svh),5rem)] leading-[1.05] [@media(max-aspect-ratio:13/10)]:text-[clamp(2.5rem,7vw,4.25rem)]">
        {words.map((word, index) => (
          <span key={index}>
            {index > 0 && " "}
            {/* Padding keeps descenders and the shadow inside the mask. */}
            <span className="-mx-[0.15em] -mb-[0.22em] -mt-[0.1em] inline-block overflow-hidden px-[0.15em] pb-[0.22em] pt-[0.1em] align-top">
              <span
                className={`inline-block animate-word-rise ${index === words.length - 1 ? "hero-accent" : ""}`}
                style={{ animationDelay: `${HEADING_DELAY + index * WORD_STAGGER}ms` }}
              >
                {word}
              </span>
            </span>
          </span>
        ))}
      </h1>
      <p className="mt-5 max-w-md overflow-hidden text-base leading-7 sm:text-lg sm:leading-8">
        <span className="block animate-word-rise" style={{ animationDelay: `${taglineDelay}ms` }}>
          {/* One sentence to a line. */}
          {heroCopy.tagline.split(/(?<=\.) /).map((sentence) => (
            <span key={sentence} className="block">
              {sentence}
            </span>
          ))}
        </span>
      </p>
    </div>
  );
}
