import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { heroCopy } from "@/content/hero";
import { projectIntro } from "@/content/project";
import towersAtNight from "@/media/hero-night.png";

export function Introduction() {
  const { eyebrow, heading, location, imageAlt, imageLabel, detail, ownership, highlights, paragraphs } = projectIntro;
  const [lead, ...rest] = paragraphs;

  return (
    <section id="about" aria-labelledby="about-title" className="project scroll-mt-18 overflow-hidden pb-16 max-lg:pt-6 md:pb-24 lg:py-32">
      <div className="mx-auto w-full max-w-[90rem] lg:px-12">
        {/* A light panel with the photograph beside it, taller than the panel so it stands proud above and below. */}
        <div className="grid items-center lg:grid-cols-[5fr_6fr]">
          <figure className="relative w-full max-lg:hidden lg:-my-12 lg:min-h-[36rem] lg:self-stretch">
            <span aria-hidden="true" className="project-outline max-lg:hidden" />
            <Reveal variant="mask" className="project-photo absolute inset-0 overflow-hidden">
              <Image
                src={towersAtNight}
                alt={imageAlt}
                fill
                sizes="(min-width: 64rem) 1280px, 1px"
                quality={90}
                placeholder="blur"
                className="object-cover object-[64%_50%]"
              />
              <span className="absolute right-3 top-3 bg-ink/60 px-3 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-page backdrop-blur-sm">
                {heroCopy.disclaimer}
              </span>
              <figcaption className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-ink/80 to-transparent px-4 pb-3 pt-10 text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-page">
                <span aria-hidden="true" className="h-px w-8 bg-highlight" />
                {imageLabel}
              </figcaption>
            </Reveal>
          </figure>

          <Reveal>
            <div className="project-panel relative px-6 py-10 max-lg:*:mx-auto max-lg:*:max-w-[36rem] sm:px-10 sm:py-12 lg:py-16 lg:pl-16 lg:pr-14">
              <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.24em] text-accent-strong">
                <span className="tabular-nums">01</span>
                <span aria-hidden="true" className="h-px w-12 bg-highlight" />
                {eyebrow}
              </p>
              <h2 id="about-title" className="mt-5 text-[clamp(2.25rem,9.4vw,3.25rem)] leading-[1.02] tracking-[-0.01em] lg:mt-4 lg:text-[clamp(2rem,3.3vw,3.4rem)] lg:leading-[1.05]">
                <span className="block">{heading[0]}</span>{" "}
                <span className="block italic text-accent-strong">{heading[1]}</span>
              </h2>

              <dl className="mt-6 flex flex-wrap items-baseline gap-x-5 border-y border-accent/50 py-3">
                <dt className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-strong">Location</dt>
                <dd className="text-base max-lg:font-display max-lg:text-2xl">{location}</dd>
              </dl>

              <Reveal variant="mask">
                <p className="mt-7 font-display leading-[1.08] lg:mt-6">
                  <span className="block text-[1.625rem] lg:text-2xl">{ownership.lead}</span>{" "}
                  <span className="mt-1 inline-block border-b-2 border-highlight pb-2 text-[clamp(2.75rem,13vw,3.75rem)] font-semibold italic text-accent-strong lg:text-[clamp(2.5rem,3.6vw,3.5rem)]">
                    {ownership.highlight}
                  </span>
                </p>
              </Reveal>

              {/* Set off to one side and run to the screen edge, so it reads as a detail rather than a second hero. */}
              <figure className="mt-8 w-full lg:hidden">
                <div className="-mr-6 ml-10 sm:-mr-10 sm:ml-28">
                  <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[4/3]">
                    <Image
                      src={detail.image}
                      alt={detail.alt}
                      fill
                      sizes="(min-width: 64rem) 1px, (min-width: 40rem) 900px, 180vw"
                      quality={90}
                      className="object-cover object-[52%_50%]"
                    />
                  </div>
                  <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 pr-6 text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
                    <span className="flex items-center gap-3 text-accent-strong">
                      <span aria-hidden="true" className="h-px w-8 bg-highlight" />
                      {detail.label}
                    </span>
                    <span>{heroCopy.disclaimer}</span>
                  </figcaption>
                </div>
              </figure>

              <p className="mt-6 font-display text-[clamp(1.15rem,1.55vw,1.45rem)] leading-[1.4] max-lg:mt-8 max-lg:text-[1.375rem] max-lg:leading-[1.45]">{lead}</p>
              <div className="mt-5 space-y-4 text-base leading-[1.8] lg:space-y-3 lg:text-[0.9375rem] lg:leading-[1.75]">
                {rest.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <dl className="project-stats mt-9 grid border-t border-accent/50 max-sm:divide-y max-sm:divide-accent/50 sm:grid-cols-3 sm:pt-6">
                {highlights.map((item) => (
                  <div key={item.label} className="flex min-w-0 gap-1.5 max-sm:flex-row-reverse max-sm:items-baseline max-sm:justify-between max-sm:py-4 sm:flex-col-reverse sm:px-4 sm:first:pl-0">
                    <dt className="text-[0.5625rem] font-semibold uppercase leading-snug tracking-[0.18em]  sm:text-[0.625rem]">{item.label}</dt>
                    <dd className="font-display text-xl lining-nums leading-none sm:text-lg lg:text-xl">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
