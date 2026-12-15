import Image from "next/image";
import { EnquiryMotion } from "@/components/sections/EnquiryMotion";
import { PendingLabel } from "@/components/ui/PendingLabel";
import { enquiryCopy } from "@/content/enquiry";
import { heroCopy } from "@/content/hero";
import { siteConfig } from "@/lib/site";
import towersAtNight from "@/media/hero-night.png";

const button = "enq-button inline-flex min-h-12 items-center gap-3 px-8 text-sm font-semibold uppercase tracking-[0.16em]";

/** The closing shot: the night render behind the enquiry call to action. */
export function EnquiryCta() {
  const { enquiryFormUrl, name } = siteConfig;
  const { eyebrow, supporting, cta, pending, imageAlt } = enquiryCopy;

  return (
    <section id="enquire" data-tone="dark" aria-labelledby="enquire-title" className="enq relative isolate flex min-h-[28rem] scroll-mt-18 items-end overflow-hidden bg-ink text-page md:min-h-[30rem] md:items-center lg:min-h-[34rem]">
      <div className="enq-bg absolute inset-0 -z-20">
        <Image src={towersAtNight} alt={imageAlt} fill sizes="100vw" placeholder="blur" className="object-cover object-[72%_45%] md:object-[60%_55%]" />
      </div>
      <div aria-hidden="true" className="enq-veil absolute inset-0 -z-10" />

      <div className="mx-auto w-full max-w-[90rem] px-5 py-14 sm:px-8 md:py-16 lg:px-12">
        <div className="enq-copy max-w-xl">
          <p className="enq-rise flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.24em] text-page/85">
            <span aria-hidden="true" className="h-px w-10 bg-page/50" />
            {eyebrow}
          </p>
          <h2 id="enquire-title" className="enq-rise mt-5 text-4xl leading-[1.06] tracking-[-0.01em] md:text-5xl lg:text-6xl">
            Enquire about {name}
          </h2>
          <p className="enq-rise mt-5 max-w-md text-base leading-7 text-page lg:text-lg lg:leading-8">{supporting}</p>
          <div className="enq-rise mt-8">
            {enquiryFormUrl ? (
              <a href={enquiryFormUrl} target="_blank" rel="noopener noreferrer" className={button}>
                {cta}
                <span aria-hidden="true">→</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <>
                <span aria-disabled="true" className={`${button} cursor-not-allowed`}>
                  {cta}
                  <span aria-hidden="true">→</span>
                </span>
                <p className="mt-3 text-page/85">
                  <PendingLabel>{pending}</PendingLabel>
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <p className="absolute bottom-3 right-4 bg-ink/70 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-page sm:right-8 lg:right-12">{heroCopy.disclaimer}</p>
      <EnquiryMotion />
    </section>
  );
}
