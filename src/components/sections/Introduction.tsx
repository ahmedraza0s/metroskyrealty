import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { heroCopy } from "@/content/hero";
import { projectIntro } from "@/content/project";
import towersAtNight from "@/media/hero-night.png";

export function Introduction() {
  const { eyebrow, heading, location, imageAlt, imageLabel, highlights, paragraphs } = projectIntro;
  const [lead, ...rest] = paragraphs;

  return (
    <section id="about" aria-labelledby="about-title" className="project scroll-mt-18 overflow-hidden py-20 md:py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[90rem] px-5 sm:px-8 lg:px-12">
        {/* A light panel with the photograph beside it, taller than the panel so it stands proud above and below. */}
        <div className="grid items-center lg:grid-cols-[5fr_6fr]">
          <figure className="relative min-h-[20rem] sm:min-h-[26rem] lg:-my-12 lg:min-h-[36rem] lg:self-stretch">
            <span aria-hidden="true" className="project-outline" />
            <Reveal variant="mask" className="project-photo absolute inset-0 overflow-hidden">
              <Image
                src={towersAtNight}
                alt={imageAlt}
                fill
                sizes="(min-width: 64rem) 1280px, 800px"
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
            <div className="project-panel px-6 py-10 sm:px-10 sm:py-12 lg:py-16 lg:pl-16 lg:pr-14">
              <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.24em] text-accent-strong">
                <span className="tabular-nums">01</span>
                <span aria-hidden="true" className="h-px w-12 bg-highlight" />
                {eyebrow}
              </p>
              <h2 id="about-title" className="mt-4 text-[clamp(2rem,3.3vw,3.4rem)] leading-[1.05] tracking-[-0.01em]">
                <span className="block">{heading[0]}</span>{" "}
                <span className="block italic text-accent-strong">{heading[1]}</span>
              </h2>

              <dl className="mt-6 flex flex-wrap items-baseline gap-x-5 border-y border-accent/50 py-3">
                <dt className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-strong">Location</dt>
                <dd className="text-base">{location}</dd>
              </dl>

              <p className="mt-6 font-display text-[clamp(1.15rem,1.55vw,1.45rem)] leading-[1.4]">{lead}</p>
              <div className="mt-5 space-y-3 text-[0.9375rem] leading-[1.75]">
                {rest.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <dl className="project-stats mt-9 grid grid-cols-3 border-t border-accent/50 pt-6">
                {highlights.map((item) => (
                  <div key={item.label} className="flex min-w-0 flex-col-reverse gap-1.5 px-2 first:pl-0 sm:px-4">
                    <dt className="text-[0.5625rem] font-semibold uppercase leading-snug tracking-[0.18em]  sm:text-[0.625rem]">{item.label}</dt>
                    <dd className="font-display text-[0.8125rem] lining-nums leading-none min-[26rem]:text-base sm:text-lg lg:text-xl">{item.value}</dd>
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
